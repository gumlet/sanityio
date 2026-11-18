import {fit} from './fit'
import {isInProgressUpload, parseAssetId, parseSource} from './parseSource'
import type {ImageSpec, Rect, ResolvedGumletConfig} from './types'

const TRANSPARENT_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8HwQACfsD/QNViZkAAAAASUVORK5CYII='

export function urlForImage(config: ResolvedGumletConfig, spec: ImageSpec): string {
  if (spec.source === undefined) {
    throw new Error('No image provided. Call urlFor(image) or .image(image) before .url().')
  }

  const image = parseSource(spec.source)
  if (!image) {
    if (isInProgressUpload(spec.source)) return TRANSPARENT_PIXEL
    throw new Error(`Unable to resolve image URL from source (${JSON.stringify(spec.source)})`)
  }

  const asset = parseAssetId(image.assetRef)
  const cropLeft = Math.round(image.crop.left * asset.width)
  const cropTop = Math.round(image.crop.top * asset.height)
  const cropRect: Rect = {
    left: cropLeft,
    top: cropTop,
    width: Math.round(asset.width - image.crop.right * asset.width - cropLeft),
    height: Math.round(asset.height - image.crop.bottom * asset.height - cropTop),
  }
  const hotSpotVerticalRadius = (image.hotspot.height * asset.height) / 2
  const hotSpotHorizontalRadius = (image.hotspot.width * asset.width) / 2
  const hotSpotCenterX = image.hotspot.x * asset.width
  const hotSpotCenterY = image.hotspot.y * asset.height
  const hotspot = {
    left: hotSpotCenterX - hotSpotHorizontalRadius,
    top: hotSpotCenterY - hotSpotVerticalRadius,
    right: hotSpotCenterX + hotSpotHorizontalRadius,
    bottom: hotSpotCenterY + hotSpotVerticalRadius,
  }

  const useEditorFrame = !(spec.focalPoint || spec.ignoreImageParams || spec.crop || spec.mode)
  const rect = useEditorFrame ? fit({crop: cropRect, hotspot}, spec) : undefined

  return specToUrl(config, asset, spec, rect)
}

function specToUrl(
  config: ResolvedGumletConfig,
  asset: {id: string; width: number; height: number; format: string},
  spec: ImageSpec,
  rect: Rect | undefined,
): string {
  const host = config.gumletHost.replace(/\/+$/, '')
  const projectId = encodeURIComponent(config.projectId)
  const dataset = encodeURIComponent(config.dataset)
  const filename = `${asset.id}-${asset.width}x${asset.height}.${asset.format}`
  const base = `${host}/images/${projectId}/${dataset}/${filename}`

  const params: string[] = []
  if (
    rect &&
    (rect.left !== 0 ||
      rect.top !== 0 ||
      rect.width !== asset.width ||
      rect.height !== asset.height)
  ) {
    params.push(`extract=${rect.left},${rect.top},${rect.width},${rect.height}`)
  }

  push(params, 'width', spec.width)
  push(params, 'height', spec.height)

  const mode = spec.mode ?? (spec.focalPoint ? 'crop' : undefined)
  const crop = spec.crop ?? (spec.focalPoint ? 'focalpoint' : undefined)
  push(params, 'mode', mode)
  push(params, 'crop', crop)

  if (spec.focalPoint) {
    push(params, 'fp-x', spec.focalPoint.x)
    push(params, 'fp-y', spec.focalPoint.y)
  }

  push(params, 'format', spec.format)
  push(params, 'quality', spec.quality)
  push(params, 'blur', spec.blur)
  if (spec.dpr && spec.dpr !== 1) push(params, 'dpr', spec.dpr)
  if (spec.background) push(params, 'bg', spec.background.replace(/^#/, ''))
  push(params, 'pad', spec.pad)

  const flip = `${spec.flipHorizontal ? 'h' : ''}${spec.flipVertical ? 'v' : ''}`
  if (flip) push(params, 'flip', flip)

  return params.length === 0 ? base : `${base}?${params.join('&')}`
}

function push(params: string[], key: string, value: string | number | undefined) {
  if (value === undefined) return
  params.push(`${key}=${encodeURIComponent(value)}`)
}
