import * as FileSystem from 'expo-file-system/legacy'
import { type ObjectDetectionModelSources } from 'react-native-executorch'

export const MAX_RECORDS_PER_SESSION = 50
export const VISUAL_QA_MODEL_CACHE_DIR = 'visual-qa-models'
export const VISUAL_QA_MODEL_CACHE_ROOT =
  (FileSystem.documentDirectory ?? FileSystem.cacheDirectory ?? 'file:///') + VISUAL_QA_MODEL_CACHE_DIR

function cachedModelUri(relativePath: string) {
  return `${VISUAL_QA_MODEL_CACHE_ROOT}/${relativePath}`
}

export const DETECTION_MODEL = {
  modelName: 'yolo26n',
  modelSource: cachedModelUri('yolo26n/yolo26n.pte'),
} satisfies ObjectDetectionModelSources

export const EMBEDDING_MODEL = {
  modelName: 'distiluse-base-multilingual-cased-v2-coreml-fp16',
  modelSource: cachedModelUri(
    'distiluse-base-multilingual-cased-v2/distiluse-base-multilingual-cased-v2_coreml_fp16.pte',
  ),
  tokenizerSource: cachedModelUri('distiluse-base-multilingual-cased-v2/tokenizer.txt'),
} as const

export const VISION_LANGUAGE_MODEL = {
  modelName: 'lfm2.5-vl-1.6b-quantized',
  modelSource: cachedModelUri('lfm2-5-vl-1-6b/lfm2_5_vl_1_6b_8da4w_xnnpack.pte'),
  tokenizerSource: cachedModelUri('lfm2-5-vl-1-6b/tokenizer.txt'),
  tokenizerConfigSource: cachedModelUri('lfm2-5-vl-1-6b/tokenizer_config.txt'),
  capabilities: ['vision'],
} as const

export const QA_LLM_MODEL = {
  modelName: 'qwen3.5-2b-quantized',
  modelSource: cachedModelUri('qwen3-5-2b/qwen3_5_2b_xnnpack_8da4w.pte'),
  tokenizerSource: cachedModelUri('qwen3-5-2b/tokenizer.txt'),
  tokenizerConfigSource: cachedModelUri('qwen3-5-2b/tokenizer_config.txt'),
} as const

export const EXECUTORCH_LLM_MODEL = QA_LLM_MODEL

export const USE_SYNTHETIC_FALLBACK = false
