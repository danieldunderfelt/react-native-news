import { ExecuTorchEmbeddings } from '@react-native-rag/executorch'
import { OPSQLiteVectorStore } from '@react-native-rag/op-sqlite'

import { countRecords, findRecords, listRecords } from './db'
import { readableLabel } from './labels'
import { EMBEDDING_MODEL } from './models'
import type {
  RetrievalContext,
  RetrievalHit,
  StructuredQueryKind,
  VisualQaRecord,
  VisualQaSession,
} from './types'

const stores = new Map<string, Promise<OPSQLiteVectorStore>>()
const QUESTION_LABEL_ALIASES: Record<string, string> = {
  audience: 'PERSON',
  audiences: 'PERSON',
  attendee: 'PERSON',
  attendees: 'PERSON',
  bottle: 'BOTTLE',
  bottles: 'BOTTLE',
  chair: 'CHAIR',
  chairs: 'CHAIR',
  computer: 'LAPTOP',
  computers: 'LAPTOP',
  cup: 'CUP',
  cups: 'CUP',
  laptop: 'LAPTOP',
  laptops: 'LAPTOP',
  member: 'PERSON',
  members: 'PERSON',
  notebook: 'BOOK',
  notebooks: 'BOOK',
  people: 'PERSON',
  person: 'PERSON',
  phone: 'CELL_PHONE',
  phones: 'CELL_PHONE',
  table: 'DINING_TABLE',
  tables: 'DINING_TABLE',
}
const STOP_WORDS = new Set([
  'about',
  'there',
  'where',
  'which',
  'what',
  'with',
  'have',
  'has',
  'near',
  'nearest',
  'detected',
  'identified',
  'subject',
  'subjects',
  'people',
  'person',
  'many',
  'much',
  'list',
  'show',
  'all',
  'top',
  'the',
  'are',
  'is',
  'a',
  'an',
  'of',
  'in',
  'to',
])

function createEmbeddings() {
  return new ExecuTorchEmbeddings({
    modelSource: EMBEDDING_MODEL.modelSource,
    tokenizerSource: EMBEDDING_MODEL.tokenizerSource,
  })
}

export function getVectorStore(session: VisualQaSession) {
  const existing = stores.get(session.vectorStoreName)

  if (existing) {
    return existing
  }

  const storePromise = new OPSQLiteVectorStore({
    name: session.vectorStoreName,
    embeddings: createEmbeddings(),
  })
    .load()
    .catch((error: unknown) => {
      stores.delete(session.vectorStoreName)
      throw error
    })

  stores.set(session.vectorStoreName, storePromise)

  return storePromise
}

export async function addRecordDocument(session: VisualQaSession, record: VisualQaRecord) {
  const store = await getVectorStore(session)
  const document = recordDocument(record)

  await store.add({
    id: record.id,
    document,
    metadata: {
      recordId: record.id,
      displayName: record.displayName,
      label: record.label,
      sessionId: record.sessionId,
    },
  })
}

export async function searchSession(session: VisualQaSession, query: string, nResults = 5) {
  try {
    const store = await getVectorStore(session)
    const results = await store.query({ queryText: query, nResults })

    return results.map<RetrievalHit>((result) => ({
      id: result.id,
      document: result.document ?? '',
      similarity: result.similarity,
      recordId: typeof result.metadata?.recordId === 'string' ? result.metadata.recordId : undefined,
      displayName:
        typeof result.metadata?.displayName === 'string' ? result.metadata.displayName : undefined,
      label: typeof result.metadata?.label === 'string' ? result.metadata.label : undefined,
    }))
  } catch {
    return searchSessionRecords(session.id, query, nResults)
  }
}

export async function retrieveQuestionContext(
  session: VisualQaSession,
  question: string,
): Promise<RetrievalContext> {
  const plan = planQuestion(question)
  const vectorHits = await searchSession(session, plan.searchText, plan.limit)
  const structuredRecords = await findRecords(session.id, {
    labels: plan.labels,
    terms: plan.terms,
    limit: plan.kind === 'list' ? plan.limit : 12,
  })
  const vectorRecords = await recordsForHits(session.id, vectorHits)
  const evidenceRecords = dedupeRecords([...structuredRecords, ...vectorRecords]).slice(0, plan.limit)
  const structuredSummary = await summarizeStructuredResults(session.id, plan, structuredRecords)

  return {
    questionKind: plan.kind,
    structuredSummary,
    structuredRecords,
    vectorHits,
    evidenceRecords,
  }
}

function recordDocument(record: VisualQaRecord) {
  const bbox = record.bbox
  const location = `box x${Math.round(bbox.x1)} y${Math.round(bbox.y1)} to x${Math.round(
    bbox.x2,
  )} y${Math.round(bbox.y2)}`

  return `${record.displayName} (${readableLabel(record.label)} / ${record.label}, confidence ${Math.round(
    record.confidence * 100,
  )}%): ${record.description} Tags: ${record.tags.join(', ')}. Location: ${location}.`
}

function planQuestion(question: string) {
  const normalized = question.toLowerCase()
  const labels = labelsFromQuestion(normalized)
  const limit = limitFromQuestion(normalized)
  const kind: StructuredQueryKind = /^\s*(is|are|do|does|can)\b/.test(normalized)
    ? 'exists'
    : /\bwhere\b/.test(normalized)
      ? 'where'
      : /\bhow many\b|\bcount\b/.test(normalized)
        ? 'count'
        : /\blist\b|\bshow\b|\ball\b|\btop\b|\bnearest\b|\bclosest\b/.test(normalized)
          ? 'list'
          : 'general'
  const terms = searchableTerms(normalized)

  return {
    kind,
    labels,
    terms,
    limit,
    searchText: terms.length ? `${question} ${terms.join(' ')}` : question,
  }
}

function labelsFromQuestion(question: string) {
  const labels = new Set<string>()

  for (const [word, label] of Object.entries(QUESTION_LABEL_ALIASES)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(question)) {
      labels.add(label)
    }
  }

  return [...labels]
}

function limitFromQuestion(question: string) {
  const match = question.match(/\b(?:top|nearest|closest|first)?\s*(\d{1,2})\b/)

  if (match?.[1]) {
    return Math.max(1, Math.min(Number(match[1]), 20))
  }

  return /\ball\b/.test(question) ? 50 : 8
}

function searchableTerms(question: string) {
  return question
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term.length > 2 && !STOP_WORDS.has(term))
}

async function recordsForHits(sessionId: string, hits: RetrievalHit[]) {
  const records = await listRecords(sessionId)
  const byId = new Map(records.map((record) => [record.id, record]))

  return hits
    .map((hit) => (hit.recordId ? byId.get(hit.recordId) : undefined))
    .filter((record): record is VisualQaRecord => Boolean(record))
}

function dedupeRecords(records: VisualQaRecord[]) {
  const seen = new Set<string>()
  const deduped: VisualQaRecord[] = []

  for (const record of records) {
    if (seen.has(record.id)) {
      continue
    }

    seen.add(record.id)
    deduped.push(record)
  }

  return deduped
}

async function summarizeStructuredResults(
  sessionId: string,
  plan: ReturnType<typeof planQuestion>,
  records: VisualQaRecord[],
) {
  if (plan.kind === 'count') {
    const count = await countRecords(sessionId, { labels: plan.labels, terms: plan.terms })

    return `Structured count matched ${count} stored subject${count === 1 ? '' : 's'}.`
  }

  if (plan.kind === 'exists') {
    return records.length
      ? `Structured search found ${records.length} likely matching subject${records.length === 1 ? '' : 's'}.`
      : 'Structured search found no direct matches.'
  }

  if (plan.kind === 'where') {
    return records.length
      ? `Structured location search matched: ${records
          .slice(0, 5)
          .map((record) => `${record.displayName} at ${JSON.stringify(record.bbox)}`)
          .join('; ')}.`
      : 'Structured location search found no direct matches.'
  }

  if (plan.kind === 'list') {
    return records.length
      ? `Structured list returned ${records.length} stored subject${records.length === 1 ? '' : 's'}.`
      : 'Structured list found no direct matches.'
  }

  return records.length
    ? `Structured search found ${records.length} direct match${records.length === 1 ? '' : 'es'}.`
    : 'Structured search found no direct matches.'
}

async function searchSessionRecords(sessionId: string, query: string, nResults: number) {
  const terms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((term) => term.length > 2)
  const records = await listRecords(sessionId)

  return records
    .map<RetrievalHit>((record) => {
      const document = recordDocument(record)
      const lowerDocument = document.toLowerCase()
      const matches = terms.filter((term) => lowerDocument.includes(term)).length

      return {
        id: record.id,
        document,
        similarity: terms.length ? matches / terms.length : 0,
        recordId: record.id,
        displayName: record.displayName,
        label: record.label,
      }
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, nResults)
}
