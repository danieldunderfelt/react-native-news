import { ExecuTorchEmbeddings } from '@react-native-rag/executorch'
import { OPSQLiteVectorStore } from '@react-native-rag/op-sqlite'

import { listRecords } from './db'
import { readableLabel } from './labels'
import { EMBEDDING_MODEL } from './models'
import type { RetrievalContext, RetrievalHit, VisualQaRecord, VisualQaSession } from './types'

const stores = new Map<string, Promise<OPSQLiteVectorStore>>()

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
  searchQuery: string,
): Promise<RetrievalContext> {
  const vectorHits = await searchSession(session, searchQuery, 8)
  const vectorRecords = await recordsForHits(session.id, vectorHits)

  return {
    searchQuery,
    vectorHits,
    evidenceRecords: dedupeRecords(vectorRecords).slice(0, 8),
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
