import distiluseModel from '../../../assets/models/visual-qa/distiluse-base-multilingual-cased-v2/distiluse-base-multilingual-cased-v2_coreml_fp16.pte'
import distiluseTokenizer from '../../../assets/models/visual-qa/distiluse-base-multilingual-cased-v2/tokenizer.txt'
import lfmVlModel from '../../../assets/models/visual-qa/lfm2-5-vl-1-6b/lfm2_5_vl_1_6b_8da4w_xnnpack.pte'
import lfmVlTokenizer from '../../../assets/models/visual-qa/lfm2-5-vl-1-6b/tokenizer.txt'
import lfmVlTokenizerConfig from '../../../assets/models/visual-qa/lfm2-5-vl-1-6b/tokenizer_config.txt'
import qwenModel from '../../../assets/models/visual-qa/qwen3-5-2b/qwen3_5_2b_xnnpack_8da4w.pte'
import qwenTokenizer from '../../../assets/models/visual-qa/qwen3-5-2b/tokenizer.txt'
import qwenTokenizerConfig from '../../../assets/models/visual-qa/qwen3-5-2b/tokenizer_config.txt'
import yolo26nModel from '../../../assets/models/visual-qa/yolo26n/yolo26n.pte'
import { type ObjectDetectionModelSources } from 'react-native-executorch'

export const MAX_RECORDS_PER_SESSION = 50

export const DETECTION_MODEL = {
  modelName: 'yolo26n',
  modelSource: yolo26nModel,
} satisfies ObjectDetectionModelSources

export const EMBEDDING_MODEL = {
  modelName: 'distiluse-base-multilingual-cased-v2-coreml-fp16',
  modelSource: distiluseModel,
  tokenizerSource: distiluseTokenizer,
} as const

export const VISION_LANGUAGE_MODEL = {
  modelName: 'lfm2.5-vl-1.6b-quantized',
  modelSource: lfmVlModel,
  tokenizerSource: lfmVlTokenizer,
  tokenizerConfigSource: lfmVlTokenizerConfig,
  capabilities: ['vision'],
} as const

export const QA_LLM_MODEL = {
  modelName: 'qwen3.5-2b-quantized',
  modelSource: qwenModel,
  tokenizerSource: qwenTokenizer,
  tokenizerConfigSource: qwenTokenizerConfig,
} as const

export const EXECUTORCH_LLM_MODEL = QA_LLM_MODEL

export const USE_SYNTHETIC_FALLBACK = false
