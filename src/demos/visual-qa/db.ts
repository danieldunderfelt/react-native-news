import { open, type DB, type Scalar } from '@op-engineering/op-sqlite'

import type { BBox, ChatMessage, ChatRole, VisualQaRecord, VisualQaSession } from './types'
import { labelsFromPrompt } from './labels'

const db = open({ name: 'visual-qa.sqlite' })

let setupPromise: Promise<void> | null = null

function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function rowString(value: Scalar | undefined) {
  return typeof value === 'string' ? value : ''
}

function rowNumber(value: Scalar | undefined) {
  return typeof value === 'number' ? value : 0
}

function parseJson(value: Scalar | undefined): unknown {
  if (typeof value !== 'string' || !value) {
    return null
  }

  try {
    const parsed: unknown = JSON.parse(value)

    return parsed
  } catch {
    return null
  }
}

function parseStringArray(value: Scalar | undefined) {
  const parsed = parseJson(value)

  return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
}

function parseBBox(value: Scalar | undefined): BBox {
  const parsed = parseJson(value)

  if (
    parsed &&
    typeof parsed === 'object' &&
    'x1' in parsed &&
    'y1' in parsed &&
    'x2' in parsed &&
    'y2' in parsed
  ) {
    if (
      typeof parsed.x1 === 'number' &&
      typeof parsed.y1 === 'number' &&
      typeof parsed.x2 === 'number' &&
      typeof parsed.y2 === 'number'
    ) {
      return { x1: parsed.x1, y1: parsed.y1, x2: parsed.x2, y2: parsed.y2 }
    }
  }

  return { x1: 0, y1: 0, x2: 0, y2: 0 }
}

function sessionFromRow(row: Record<string, Scalar>): VisualQaSession {
  return {
    id: rowString(row.id),
    createdAt: rowString(row.created_at),
    title: rowString(row.title),
    ingestPrompt: rowString(row.ingest_prompt),
    targetLabels: parseStringArray(row.target_labels_json),
    status: rowString(row.status) === 'ingesting' ? 'ingesting' : 'ready',
    vectorStoreName: rowString(row.vector_store_name),
    recordCount: rowNumber(row.record_count),
  }
}

function recordFromRow(row: Record<string, Scalar>): VisualQaRecord {
  return {
    id: rowString(row.id),
    sessionId: rowString(row.session_id),
    ordinal: rowNumber(row.ordinal),
    subjectKey: rowString(row.subject_key),
    label: rowString(row.label),
    displayName: rowString(row.display_name),
    description: rowString(row.description),
    confidence: rowNumber(row.confidence),
    bbox: parseBBox(row.bbox_json),
    tags: parseStringArray(row.tags_json),
    createdAt: rowString(row.created_at),
  }
}

function messageFromRow(row: Record<string, Scalar>): ChatMessage {
  const role = rowString(row.role)

  return {
    id: rowString(row.id),
    sessionId: rowString(row.session_id),
    role: role === 'assistant' || role === 'system' ? role : 'user',
    content: rowString(row.content),
    createdAt: rowString(row.created_at),
  }
}

export function getVisualQaDb(): DB {
  return db
}

export async function setupVisualQaDb() {
  setupPromise ??= db.executeBatch([
    [
      `CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        title TEXT NOT NULL,
        ingest_prompt TEXT NOT NULL,
        target_labels_json TEXT NOT NULL,
        status TEXT NOT NULL,
        vector_store_name TEXT NOT NULL,
        record_count INTEGER NOT NULL DEFAULT 0
      );`,
    ],
    [
      `CREATE TABLE IF NOT EXISTS records (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        ordinal INTEGER NOT NULL,
        subject_key TEXT NOT NULL,
        label TEXT NOT NULL,
        display_name TEXT NOT NULL,
        description TEXT NOT NULL,
        confidence REAL NOT NULL,
        bbox_json TEXT NOT NULL,
        tags_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(session_id, subject_key)
      );`,
    ],
    [
      `CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      );`,
    ],
  ]).then(() => undefined)

  return setupPromise
}

export async function listSessions() {
  await setupVisualQaDb()
  const result = await db.execute('SELECT * FROM sessions ORDER BY created_at DESC')

  return result.rows.map(sessionFromRow)
}

export async function createSession(prompt: string) {
  await setupVisualQaDb()
  const now = new Date().toISOString()
  const targetLabels = labelsFromPrompt(prompt)
  const session: VisualQaSession = {
    id: id('session'),
    createdAt: now,
    title: prompt.trim() || 'Visual scan',
    ingestPrompt: prompt.trim() || 'Look for people and interesting objects.',
    targetLabels,
    status: 'ingesting',
    vectorStoreName: `visual_qa_${Date.now().toString(36)}`,
    recordCount: 0,
  }

  await db.execute(
    `INSERT INTO sessions
      (id, created_at, title, ingest_prompt, target_labels_json, status, vector_store_name, record_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      session.id,
      session.createdAt,
      session.title,
      session.ingestPrompt,
      JSON.stringify(session.targetLabels),
      session.status,
      session.vectorStoreName,
      session.recordCount,
    ],
  )

  return session
}

export async function deleteSession(sessionId: string) {
  await setupVisualQaDb()
  await db.transaction(async (tx) => {
    await tx.execute('DELETE FROM messages WHERE session_id = ?', [sessionId])
    await tx.execute('DELETE FROM records WHERE session_id = ?', [sessionId])
    await tx.execute('DELETE FROM sessions WHERE id = ?', [sessionId])
  })
}

export async function updateSessionStatus(sessionId: string, status: VisualQaSession['status']) {
  await setupVisualQaDb()
  await db.execute('UPDATE sessions SET status = ? WHERE id = ?', [status, sessionId])
}

export async function getSession(sessionId: string) {
  await setupVisualQaDb()
  const result = await db.execute('SELECT * FROM sessions WHERE id = ? LIMIT 1', [sessionId])

  return result.rows[0] ? sessionFromRow(result.rows[0]) : null
}

export async function listRecords(sessionId: string) {
  await setupVisualQaDb()
  const result = await db.execute('SELECT * FROM records WHERE session_id = ? ORDER BY ordinal ASC', [
    sessionId,
  ])

  return result.rows.map(recordFromRow)
}

export async function findRecords(
  sessionId: string,
  {
    labels = [],
    terms = [],
    limit = 12,
  }: {
    labels?: string[]
    terms?: string[]
    limit?: number
  },
) {
  await setupVisualQaDb()
  const clauses = ['session_id = ?']
  const params: Scalar[] = [sessionId]
  const normalizedLabels = [...new Set(labels.map((label) => label.toUpperCase()))]
  const normalizedTerms = [...new Set(terms.map((term) => term.toLowerCase()).filter(Boolean))]

  if (normalizedLabels.length) {
    clauses.push(`label IN (${normalizedLabels.map(() => '?').join(', ')})`)
    params.push(...normalizedLabels)
  }

  for (const term of normalizedTerms) {
    clauses.push(
      '(LOWER(display_name) LIKE ? OR LOWER(label) LIKE ? OR LOWER(description) LIKE ? OR LOWER(tags_json) LIKE ?)',
    )
    params.push(`%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`)
  }

  params.push(Math.max(1, Math.min(limit, 50)))

  const result = await db.execute(
    `SELECT * FROM records
      WHERE ${clauses.join(' AND ')}
      ORDER BY ordinal ASC
      LIMIT ?`,
    params,
  )

  return result.rows.map(recordFromRow)
}

export async function countRecords(
  sessionId: string,
  options: {
    labels?: string[]
    terms?: string[]
  },
) {
  const records = await findRecords(sessionId, { ...options, limit: 50 })

  return records.length
}

export async function addRecord(
  record: Omit<VisualQaRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string },
) {
  await setupVisualQaDb()
  const fullRecord: VisualQaRecord = {
    ...record,
    id: record.id ?? id('record'),
    createdAt: record.createdAt ?? new Date().toISOString(),
  }

  await db.transaction(async (tx) => {
    await tx.execute(
      `INSERT OR IGNORE INTO records
        (id, session_id, ordinal, subject_key, label, display_name, description, confidence, bbox_json, tags_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fullRecord.id,
        fullRecord.sessionId,
        fullRecord.ordinal,
        fullRecord.subjectKey,
        fullRecord.label,
        fullRecord.displayName,
        fullRecord.description,
        fullRecord.confidence,
        JSON.stringify(fullRecord.bbox),
        JSON.stringify(fullRecord.tags),
        fullRecord.createdAt,
      ],
    )
    await tx.execute('UPDATE sessions SET record_count = (SELECT COUNT(*) FROM records WHERE session_id = ?) WHERE id = ?', [
      fullRecord.sessionId,
      fullRecord.sessionId,
    ])
  })

  return fullRecord
}

export async function listMessages(sessionId: string) {
  await setupVisualQaDb()
  const result = await db.execute('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC', [
    sessionId,
  ])

  return result.rows.map(messageFromRow)
}

export async function addMessage(sessionId: string, role: ChatRole, content: string) {
  await setupVisualQaDb()
  const message: ChatMessage = {
    id: id('message'),
    sessionId,
    role,
    content,
    createdAt: new Date().toISOString(),
  }

  await db.execute(
    'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)',
    [message.id, message.sessionId, message.role, message.content, message.createdAt],
  )

  return message
}
