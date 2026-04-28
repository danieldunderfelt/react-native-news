import * as FileSystem from 'expo-file-system/legacy'
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'

import type { BBox, ImageSize, VisualDetection } from './types'

const CROP_PADDING_RATIO = 0.15

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function paddedCropRect(bbox: BBox, source: ImageSize, target: ImageSize) {
  const scaleX = target.width / source.width
  const scaleY = target.height / source.height
  const x1 = bbox.x1 * scaleX
  const y1 = bbox.y1 * scaleY
  const x2 = bbox.x2 * scaleX
  const y2 = bbox.y2 * scaleY
  const width = Math.max(1, x2 - x1)
  const height = Math.max(1, y2 - y1)
  const padX = width * CROP_PADDING_RATIO
  const padY = height * CROP_PADDING_RATIO
  const originX = clamp(Math.floor(x1 - padX), 0, target.width - 1)
  const originY = clamp(Math.floor(y1 - padY), 0, target.height - 1)
  const maxWidth = target.width - originX
  const maxHeight = target.height - originY

  return {
    originX,
    originY,
    width: clamp(Math.ceil(width + padX * 2), 1, maxWidth),
    height: clamp(Math.ceil(height + padY * 2), 1, maxHeight),
  }
}

export async function cropDetectionFromPhoto({
  detection,
  photoUri,
}: {
  detection: VisualDetection
  photoUri: string
}) {
  const photo = await manipulateAsync(photoUri, [], { compress: 1, format: SaveFormat.JPEG })
  const sourceSize = detection.frameSize ?? { width: photo.width, height: photo.height }
  const crop = paddedCropRect(detection.bbox, sourceSize, { width: photo.width, height: photo.height })
  const result = await manipulateAsync(
    photo.uri,
    [{ crop }, { resize: { width: Math.min(768, crop.width) } }],
    {
      compress: 0.86,
      format: SaveFormat.JPEG,
    },
  )

  return result.uri
}

export async function preparePhotoForDetection(uri: string) {
  const sourceInfo = await FileSystem.getInfoAsync(uri)

  if (!sourceInfo.exists) {
    throw new Error(`Captured photo does not exist: ${uri}`)
  }

  const image = await manipulateAsync(uri, [], {
    compress: 0.95,
    format: SaveFormat.JPEG,
  })
  const normalizedInfo = await FileSystem.getInfoAsync(image.uri)

  if (!normalizedInfo.exists) {
    throw new Error(`Normalized detection image does not exist: ${image.uri}`)
  }

  return {
    uri: image.uri,
    size: { width: image.width, height: image.height },
  }
}

export async function getImageSize(uri: string): Promise<ImageSize> {
  const image = await manipulateAsync(uri, [], { compress: 1, format: SaveFormat.JPEG })

  return { width: image.width, height: image.height }
}
