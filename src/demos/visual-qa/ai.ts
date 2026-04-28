import { apple } from '@react-native-ai/apple'
import { generateText } from 'ai'

import { EMBEDDING_MODEL, QA_LLM_MODEL, VISION_LANGUAGE_MODEL } from './models'
import type { RetrievalContext, SubjectCandidate, VisualQaRecord, VisualQaSession } from './types'

const DETECTION_MODEL_NOTE = 'YOLO26N from react-native-executorch'

type Message = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

async function generateWithApple(prompt: string) {
  const result = await generateText({
    model: apple(),
    prompt,
  })

  return result.text.trim()
}

export async function describeSubject(session: VisualQaSession, candidate: SubjectCandidate) {
  return generateWithApple(descriptionPrompt(session, candidate))
}

export function descriptionPrompt(session: VisualQaSession, candidate: SubjectCandidate) {
  return `You are describing a detected subject for a local visual QA demo.

Scan instruction: ${session.ingestPrompt}
Detected subject: ${candidate.displayName}
Detected class: ${candidate.detection.label}
Confidence: ${Math.round(candidate.detection.score * 100)}%
Bounding box: ${JSON.stringify(candidate.detection.bbox)}
Subject crop: ${candidate.cropImageUri ?? 'not captured'}

Write one detailed, neutral, searchable sentence from the padded subject crop. Include visible non-sensitive details that help answer later questions: detected class, dominant clothing or object colors, clothing/object type, accessories, pose, position in the crop/frame, and nearby objects. If the subject is a person, do not infer identity, age, gender, ethnicity, emotions, attractiveness, health, occupation, or other sensitive traits.`
}

export async function answerQuestion({
  session,
  messages,
  question,
  retrieval,
}: {
  session: VisualQaSession
  messages: Message[]
  question: string
  retrieval: RetrievalContext
}) {
  const vectorContext = retrieval.vectorHits.length
    ? retrieval.vectorHits
        .map(
          (hit, index) =>
            `${index + 1}. ${hit.displayName ?? 'Stored subject'} (${Math.round(
              hit.similarity * 100,
            )}%): ${hit.document}`,
        )
        .join('\n')
    : 'No matching records were found.'
  const evidence = retrieval.evidenceRecords.length
    ? retrieval.evidenceRecords.map((record, index) => `${index + 1}. ${recordForPrompt(record)}`).join('\n')
    : 'No compact evidence records were found.'

  const prompt = `You are answering questions about a local visual QA session.

Session title: ${session.title}
Scan instruction: ${session.ingestPrompt}
Question type: ${retrieval.questionKind}
Structured query result: ${retrieval.structuredSummary}

Compact evidence records:
${evidence}

Nearest vector hits:
${vectorContext}

Recent chat:
${messages.slice(-6).map((message) => `${message.role}: ${message.content}`).join('\n')}

Question: ${question}

Answer concisely using only the structured result and compact evidence. For yes/no questions, say yes only when evidence supports it. For "where" questions, describe the subject's visible position or bounding box. For count questions, use the structured count and mention uncertainty if descriptions are ambiguous. If the question asks about something not in the database, say what is missing.

Safety: if a record is a person, do not infer identity, age, gender, ethnicity, emotions, attractiveness, health, or other sensitive traits. Only mention visible non-sensitive details such as detected class, clothing color/type, accessories, pose/location in frame, nearby objects, and stored description.`

  return generateWithApple(prompt)
}

function recordForPrompt(record: VisualQaRecord) {
  return `${record.displayName} (${record.label}, ${Math.round(record.confidence * 100)}%): ${
    record.description
  } Tags: ${record.tags.join(', ')}. BBox: ${JSON.stringify(record.bbox)}.`
}

export const modelDownloadNotes = [
  `Detector: ${DETECTION_MODEL_NOTE}`,
  `VLM describer: ${VISION_LANGUAGE_MODEL.modelName}`,
  `Embeddings: ${EMBEDDING_MODEL.modelName}`,
  `QA LLM fallback: ${QA_LLM_MODEL.modelName}`,
]
