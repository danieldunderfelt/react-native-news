import { apple } from '@react-native-ai/apple'
import { generateText } from 'ai'

import { EMBEDDING_MODEL, QA_LLM_MODEL, VISION_LANGUAGE_MODEL } from './models'
import type { RetrievalContext, SubjectCandidate, VisualQaRecord, VisualQaSession } from './types'

const DETECTION_MODEL_NOTE = 'YOLO26N from react-native-executorch'
export const SUBJECT_DESCRIPTION_SYSTEM_PROMPT =
  'You describe one cropped visual subject for a local visual QA app. Be detailed, neutral, and searchable. The description should say what the subject is, where it is, all traits such as color, size, shape, and other visible details.'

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

export async function createRetrievalQuery(question: string) {
  const prompt = `Rewrite this user question as one short semantic vector-search query for stored visual subject descriptions.

Return only the search query. Include the concrete object, attribute, color, location, count target, or trait being asked about. Do not answer the question.

Question: ${question}`

  const query = await generateWithApple(prompt)

  return query.replace(/^["']|["']$/g, '').trim() || question
}

export function descriptionPrompt(session: VisualQaSession, candidate: SubjectCandidate) {
  return `<image>

Scan instruction: ${session.ingestPrompt}
Detected subject: ${candidate.displayName}
Detected class: ${candidate.detection.label}
Confidence: ${Math.round(candidate.detection.score * 100)}%
Bounding box: ${JSON.stringify(candidate.detection.bbox)}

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
    ? retrieval.evidenceRecords
        .map((record, index) => `${index + 1}. ${recordForPrompt(record)}`)
        .join('\n')
    : 'No compact evidence records were found.'

  const prompt = `You are answering questions about a local visual QA session.

Session title: ${session.title}
Scan instruction: ${session.ingestPrompt}
Vector search query used: ${retrieval.searchQuery}

Retrieved records:
${evidence}

Nearest vector hits:
${vectorContext}

Recent chat:
${messages
  .slice(-6)
  .map((message) => `${message.role}: ${message.content}`)
  .join('\n')}

Question: ${question}

Answer concisely using only the retrieved records and nearest vector hits. For yes/no questions, say yes only when retrieval supports it. For "where" questions, describe the subject's visible position or bounding box from the retrieved records. For count/list questions, count or list only retrieved evidence and mention when the answer depends on what was retrieved. If retrieval does not contain the requested subject or trait, say what is missing.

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
