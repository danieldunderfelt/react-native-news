export type DemoMode = 'index' | 'ingest' | 'qa'

export type SessionStatus = 'ingesting' | 'ready'

export type VisualQaSession = {
  id: string
  createdAt: string
  title: string
  ingestPrompt: string
  targetLabels: string[]
  status: SessionStatus
  vectorStoreName: string
  recordCount: number
}

export type BBox = {
  x1: number
  y1: number
  x2: number
  y2: number
}

export type ImageSize = {
  width: number
  height: number
}

export type VisualDetection = {
  id: string
  label: string
  score: number
  bbox: BBox
  isTarget: boolean
  frameSize?: ImageSize
  sourceImageUri?: string
}

export type VisualQaRecord = {
  id: string
  sessionId: string
  ordinal: number
  subjectKey: string
  label: string
  displayName: string
  description: string
  confidence: number
  bbox: BBox
  tags: string[]
  createdAt: string
}

export type ChatRole = 'user' | 'assistant' | 'system'

export type ChatMessage = {
  id: string
  sessionId: string
  role: ChatRole
  content: string
  createdAt: string
}

export type RetrievalHit = {
  id: string
  document: string
  similarity: number
  recordId?: string
  displayName?: string
  label?: string
}

export type StructuredQueryKind = 'general' | 'list' | 'exists' | 'where' | 'count'

export type RetrievalContext = {
  questionKind: StructuredQueryKind
  structuredSummary: string
  structuredRecords: VisualQaRecord[]
  vectorHits: RetrievalHit[]
  evidenceRecords: VisualQaRecord[]
}

export type SubjectCandidate = {
  detection: VisualDetection
  subjectKey: string
  displayName: string
  ordinal: number
  cropImageUri?: string
}
