import { apple } from '@react-native-ai/apple'
import { generateText } from 'ai'

import { EXECUTORCH_LLM_MODEL } from './models'
import type { RetrievalHit, SubjectCandidate, VisualQaSession } from './types'

const DETECTION_MODEL_NOTE = 'YOLO26N from react-native-executorch'
const EMBEDDINGS_MODEL_NOTE = 'ALL_MINILM_L6_V2 from react-native-executorch'

type Message = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

function fallbackDescription(candidate: SubjectCandidate, prompt: string) {
  return `${candidate.displayName} is a ${candidate.detection.label.toLowerCase()} detected with ${Math.round(
    candidate.detection.score * 100,
  )}% confidence while scanning for: ${prompt}.`
}

function fallbackAnswer(question: string, hits: RetrievalHit[]) {
  if (!hits.length) {
    return `I do not have any matching visual records yet. The question was: ${question}`
  }

  return `Based on the closest stored visual records: ${hits
    .map((hit) => hit.displayName ?? hit.document)
    .join(', ')}.`
}

async function generateWithApple(prompt: string) {
  const result = await generateText({
    model: apple(),
    prompt,
  })

  return result.text.trim()
}

export async function describeSubject(session: VisualQaSession, candidate: SubjectCandidate) {
  const prompt = `You are describing a detected subject for a local visual QA demo.

Scan instruction: ${session.ingestPrompt}
Detected subject: ${candidate.displayName}
Detected class: ${candidate.detection.label}
Confidence: ${Math.round(candidate.detection.score * 100)}%
Bounding box: ${JSON.stringify(candidate.detection.bbox)}

Write one short, neutral sentence. If the subject is a person, do not infer identity, age, gender, ethnicity, emotions, attractiveness, health, or other sensitive traits. Focus only on non-sensitive visible context and the detected class.`

  try {
    return await generateWithApple(prompt)
  } catch {
    return fallbackDescription(candidate, session.ingestPrompt)
  }
}

export async function answerQuestion({
  session,
  messages,
  question,
  hits,
}: {
  session: VisualQaSession
  messages: Message[]
  question: string
  hits: RetrievalHit[]
}) {
  const context = hits.length
    ? hits
        .map(
          (hit, index) =>
            `${index + 1}. ${hit.displayName ?? 'Stored subject'} (${Math.round(
              hit.similarity * 100,
            )}%): ${hit.document}`,
        )
        .join('\n')
    : 'No matching records were found.'

  const prompt = `You are answering questions about a local visual QA session.

Session title: ${session.title}
Scan instruction: ${session.ingestPrompt}
Stored visual records:
${context}

Recent chat:
${messages.slice(-6).map((message) => `${message.role}: ${message.content}`).join('\n')}

Question: ${question}

Answer concisely using the stored records when relevant. If the question asks about something not in the database, say what is missing.`

  try {
    return await generateWithApple(prompt)
  } catch {
    return fallbackAnswer(question, hits)
  }
}

export const modelDownloadNotes = [
  `Detector: ${DETECTION_MODEL_NOTE}`,
  `Embeddings: ${EMBEDDINGS_MODEL_NOTE}`,
  `LLM fallback: ${EXECUTORCH_LLM_MODEL.modelName}`,
]
