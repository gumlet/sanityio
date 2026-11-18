import type {Rect} from './types'

export interface HotspotRect {
  left: number
  top: number
  right: number
  bottom: number
}

/**
 * Same crop window `@sanity/image-url` sends as `rect`.
 * Gumlet applies it as `extract` before resize, so the editor crop and hotspot survive the host change.
 */
export function fit(
  source: {crop: Rect; hotspot: HotspotRect},
  spec: {width?: number; height?: number},
): Rect {
  const imgWidth = spec.width
  const imgHeight = spec.height
  const crop = source.crop

  if (!(imgWidth && imgHeight)) return crop

  const hotspot = source.hotspot
  const desiredAspectRatio = imgWidth / imgHeight
  const cropAspectRatio = crop.width / crop.height

  if (cropAspectRatio > desiredAspectRatio) {
    const height = Math.round(crop.height)
    const width = Math.round(height * desiredAspectRatio)
    const top = Math.max(0, Math.round(crop.top))
    const hotspotXCenter = Math.round((hotspot.right - hotspot.left) / 2 + hotspot.left)
    let left = Math.max(0, Math.round(hotspotXCenter - width / 2))

    if (left < crop.left) {
      left = crop.left
    } else if (left + width > crop.left + crop.width) {
      left = crop.left + crop.width - width
    }

    return {left, top, width, height}
  }

  const width = crop.width
  const height = Math.round(width / desiredAspectRatio)
  const left = Math.max(0, Math.round(crop.left))
  const hotspotYCenter = Math.round((hotspot.bottom - hotspot.top) / 2 + hotspot.top)
  let top = Math.max(0, Math.round(hotspotYCenter - height / 2))

  if (top < crop.top) {
    top = crop.top
  } else if (top + height > crop.top + crop.height) {
    top = crop.top + crop.height - height
  }

  return {left, top, width, height}
}
