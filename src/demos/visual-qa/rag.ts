import { ExecuTorchEmbeddings } from '@react-native-rag/executorch'
import { OPSQLiteVectorStore } from '@react-native-rag/op-sqlite'

import { listRecords } from './db'
import { EMBEDDING_MODEL } from './models'
import type { RetrievalHit, VisualQaRecord, VisualQaSession } from './types'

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
  const document = `${record.displayName} (${record.label}): ${record.description}`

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

async function searchSessionRecords(sessionId: string, query: string, nResults: number) {
  const terms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((term) => term.length > 2)
  const records = await listRecords(sessionId)

  return records
    .map<RetrievalHit>((record) => {
      const document = `${record.displayName} (${record.label}): ${record.description}`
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
