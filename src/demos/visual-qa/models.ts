import {
  ALL_MINILM_L6_V2,
  LFM2_5_350M_QUANTIZED,
  YOLO26N,
  type ObjectDetectionModelSources,
} from 'react-native-executorch'

export const MAX_RECORDS_PER_SESSION = 50

export const DETECTION_MODEL = YOLO26N satisfies ObjectDetectionModelSources

export const EMBEDDING_MODEL = ALL_MINILM_L6_V2

export const EXECUTORCH_LLM_MODEL = LFM2_5_350M_QUANTIZED

export const USE_SYNTHETIC_FALLBACK = false
