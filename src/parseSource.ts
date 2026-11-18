import type {
  ParsedAsset,
  ParsedImage,
  SanityImageCrop,
  SanityImageHotspot,
  SanityImageSource,
} from './types'

const ASSET_ID = /^image-(.+)-(\d+)x(\d+)-([a-z0-9]+)$/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isUrl(value: string): boolean {
  return /^https?:\/\//i.test(value)
}

function urlToId(url: string): string {
  const filename = url.split(/[?#]/)[0]?.split('/').pop() ?? ''
  return `image-${filename}`.replace(/\.([a-z0-9]+)$/i, '-$1')
}

function numberField(value: unknown, key: string, fallback: number): number {
  if (!isRecord(value)) return fallback
  const next = value[key]
  return typeof next === 'number' && Number.isFinite(next) ? next : fallback
}

function cropFrom(value: unknown): SanityImageCrop {
  return {
    left: numberField(value, 'left', 0),
    right: numberField(value, 'right', 0),
    top: numberField(value, 'top', 0),
    bottom: numberField(value, 'bottom', 0),
  }
}

function hotspotFrom(value: unknown): SanityImageHotspot {
  return {
    x: numberField(value, 'x', 0.5),
    y: numberField(value, 'y', 0.5),
    height: numberField(value, 'height', 1),
    width: numberField(value, 'width', 1),
  }
}

export function isInProgressUpload(source: SanityImageSource): boolean {
  if (typeof source !== 'object' || !source._upload) return false
  if (!('asset' in source) || !isRecord(source.asset)) return true
  return typeof source.asset._ref !== 'string' && typeof source.asset._id !== 'string'
}

export function parseSource(source: SanityImageSource | null | undefined): ParsedImage | null {
  if (!source) return null

  if (typeof source === 'string') {
    return applyDefaults(isUrl(source) ? urlToId(source) : source)
  }

  if ('asset' in source && isRecord(source.asset)) {
    const asset = source.asset
    const ref =
      typeof asset._ref === 'string'
        ? asset._ref
        : typeof asset._id === 'string'
          ? asset._id
          : typeof asset.url === 'string'
            ? urlToId(asset.url)
            : null

    if (!ref) return null
    return applyDefaults(ref, 'crop' in source ? source.crop : undefined, source.hotspot)
  }

  if ('_ref' in source && typeof source._ref === 'string') {
    return applyDefaults(source._ref)
  }

  if ('_id' in source && typeof source._id === 'string') {
    return applyDefaults(source._id)
  }

  return null
}

function applyDefaults(assetRef: string, crop?: unknown, hotspot?: unknown): ParsedImage {
  return {
    assetRef,
    crop: cropFrom(crop),
    hotspot: hotspotFrom(hotspot),
  }
}

export function parseAssetId(ref: string): ParsedAsset {
  const match = ASSET_ID.exec(ref)
  if (!match) {
    throw new Error(
      `Malformed asset _ref '${ref}'. Expected an id like "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg".`,
    )
  }

  const [, id, width, height, format] = match
  return {
    id,
    width: Number(width),
    height: Number(height),
    format: format.toLowerCase(),
  }
}
