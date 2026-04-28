import * as FileSystem from 'expo-file-system/legacy'

import { VISUAL_QA_MODEL_CACHE_ROOT } from './models'

const MODEL_BASE_URL = process.env.EXPO_PUBLIC_VISUAL_QA_MODEL_BASE_URL
const SOFTWARE_MANSION_BASE_URL = 'https://huggingface.co/software-mansion'

const SOFTWARE_MANSION_MODEL_URLS: Record<string, string> = {
  'yolo26n/yolo26n.pte':
    'react-native-executorch-yolo26/resolve/main/yolo26n/xnnpack/yolo26n.pte',
  'lfm2-5-vl-1-6b/lfm2_5_vl_1_6b_8da4w_xnnpack.pte':
    'react-native-executorch-lfm2.5-VL-1.6B/resolve/main/quantized/lfm2_5_vl_1_6b_8da4w_xnnpack.pte',
  'lfm2-5-vl-1-6b/tokenizer.txt':
    'react-native-executorch-lfm2.5-VL-1.6B/resolve/main/tokenizer.json',
  'lfm2-5-vl-1-6b/tokenizer_config.txt':
    'react-native-executorch-lfm2.5-VL-1.6B/resolve/main/tokenizer_config.json',
  'distiluse-base-multilingual-cased-v2/distiluse-base-multilingual-cased-v2_coreml_fp16.pte':
    'react-native-executorch-distiluse-base-multilingual-cased-v2/resolve/main/coreml/distiluse-base-multilingual-cased-v2_coreml_fp16.pte',
  'distiluse-base-multilingual-cased-v2/tokenizer.txt':
    'react-native-executorch-distiluse-base-multilingual-cased-v2/resolve/main/tokenizer.json',
  'qwen3-5-2b/qwen3_5_2b_xnnpack_8da4w.pte':
    'react-native-executorch-qwen-3/resolve/main/qwen-3-1.7B/quantized/qwen3_1_7b_8da4w.pte',
  'qwen3-5-2b/tokenizer.txt': 'react-native-executorch-qwen-3/resolve/main/tokenizer.json',
  'qwen3-5-2b/tokenizer_config.txt':
    'react-native-executorch-qwen-3/resolve/main/tokenizer_config.json',
}

export type VisualQaModelAsset = {
  label: string
  relativePath: string
  sizeLabel: string
  requiredForIngest: boolean
}

export type ModelDownloadProgress = {
  currentFile?: string
  downloadedBytes: number
  totalBytes: number
}

export const VISUAL_QA_MODEL_ASSETS: VisualQaModelAsset[] = [
  {
    label: 'YOLO detector',
    relativePath: 'yolo26n/yolo26n.pte',
    sizeLabel: '10 MB',
    requiredForIngest: true,
  },
  {
    label: 'Visual language model',
    relativePath: 'lfm2-5-vl-1-6b/lfm2_5_vl_1_6b_8da4w_xnnpack.pte',
    sizeLabel: '2.4 GB',
    requiredForIngest: true,
  },
  {
    label: 'VLM tokenizer',
    relativePath: 'lfm2-5-vl-1-6b/tokenizer.txt',
    sizeLabel: 'small',
    requiredForIngest: true,
  },
  {
    label: 'VLM tokenizer config',
    relativePath: 'lfm2-5-vl-1-6b/tokenizer_config.txt',
    sizeLabel: 'small',
    requiredForIngest: true,
  },
  {
    label: 'Embedding model',
    relativePath:
      'distiluse-base-multilingual-cased-v2/distiluse-base-multilingual-cased-v2_coreml_fp16.pte',
    sizeLabel: '271 MB',
    requiredForIngest: true,
  },
  {
    label: 'Embedding tokenizer',
    relativePath: 'distiluse-base-multilingual-cased-v2/tokenizer.txt',
    sizeLabel: 'small',
    requiredForIngest: true,
  },
  {
    label: 'QA LLM',
    relativePath: 'qwen3-5-2b/qwen3_5_2b_xnnpack_8da4w.pte',
    sizeLabel: '3 GB',
    requiredForIngest: false,
  },
  {
    label: 'QA LLM tokenizer',
    relativePath: 'qwen3-5-2b/tokenizer.txt',
    sizeLabel: 'small',
    requiredForIngest: false,
  },
  {
    label: 'QA LLM tokenizer config',
    relativePath: 'qwen3-5-2b/tokenizer_config.txt',
    sizeLabel: 'small',
    requiredForIngest: false,
  },
]

export function localModelUri(relativePath: string) {
  return `${VISUAL_QA_MODEL_CACHE_ROOT}/${relativePath}`
}

export async function getVisualQaModelReadiness() {
  const statuses = await Promise.all(
    VISUAL_QA_MODEL_ASSETS.map(async (asset) => {
      const fileInfo = await FileSystem.getInfoAsync(localModelUri(asset.relativePath))

      return {
        ...asset,
        exists: fileInfo.exists,
        localUri: fileInfo.exists ? fileInfo.uri : localModelUri(asset.relativePath),
        size: fileInfo.exists ? fileInfo.size : undefined,
      }
    }),
  )
  const requiredAssets = statuses.filter((asset) => asset.requiredForIngest)

  return {
    statuses,
    requiredReady: requiredAssets.every((asset) => asset.exists),
    allReady: statuses.every((asset) => asset.exists),
  }
}

export async function downloadVisualQaModels({
  includeQaModel,
  onProgress,
}: {
  includeQaModel: boolean
  onProgress?: (progress: ModelDownloadProgress) => void
}) {
  if (!MODEL_BASE_URL) {
    throw new Error('Set EXPO_PUBLIC_VISUAL_QA_MODEL_BASE_URL to download Visual QA models.')
  }

  const assets = VISUAL_QA_MODEL_ASSETS.filter((asset) => includeQaModel || asset.requiredForIngest)

  await assets.reduce<Promise<void>>(async (previousDownload, asset) => {
    await previousDownload

    const destination = localModelUri(asset.relativePath)
    const existing = await FileSystem.getInfoAsync(destination)

    if (existing.exists) {
      return
    }

    await FileSystem.makeDirectoryAsync(parentDirectory(destination), { intermediates: true })

    const download = FileSystem.createDownloadResumable(
      downloadUrlForAsset(asset.relativePath),
      destination,
      {},
      (progress) => {
        onProgress?.({
          currentFile: asset.label,
          downloadedBytes: progress.totalBytesWritten,
          totalBytes: progress.totalBytesExpectedToWrite,
        })
      },
    )

    await download.downloadAsync()
  }, Promise.resolve())
}

function downloadUrlForAsset(relativePath: string) {
  const baseUrl = MODEL_BASE_URL?.replace(/\/$/, '')

  if (baseUrl === SOFTWARE_MANSION_BASE_URL) {
    const hostedPath = SOFTWARE_MANSION_MODEL_URLS[relativePath]

    if (!hostedPath) {
      throw new Error(`No Software Mansion hosted model URL configured for ${relativePath}.`)
    }

    return `${baseUrl}/${hostedPath}`
  }

  return `${baseUrl}/${relativePath}`
}

function parentDirectory(uri: string) {
  return uri.slice(0, uri.lastIndexOf('/'))
}
