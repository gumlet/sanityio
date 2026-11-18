export interface SanityImageCrop {
  left: number
  right: number
  top: number
  bottom: number
}

export interface SanityImageHotspot {
  x: number
  y: number
  height: number
  width: number
}

export interface SanityImageAsset {
  _ref?: string
  _id?: string
  url?: string
}

/** A Sanity image field value, an asset document, an asset reference, or an asset id. */
export type SanityImageSource =
  | string
  | {_ref: string; _upload?: unknown}
  | {_id: string; _upload?: unknown}
  | {
      asset?: SanityImageAsset
      crop?: Partial<SanityImageCrop>
      hotspot?: Partial<SanityImageHotspot>
      _upload?: unknown
    }

export interface ParsedImage {
  assetRef: string
  crop: SanityImageCrop
  hotspot: SanityImageHotspot
}

export interface ParsedAsset {
  id: string
  width: number
  height: number
  format: string
}

export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

export const GUMLET_MODES = ['fit', 'crop', 'stretch', 'min', 'max', 'fill', 'fillmax'] as const
export const GUMLET_CROPS = [
  'entropy',
  'smart',
  'top',
  'topleft',
  'left',
  'bottomleft',
  'bottom',
  'bottomright',
  'right',
  'topright',
  'faces',
  'center',
  'focalpoint',
] as const
export const GUMLET_FORMATS = ['auto', 'jpeg', 'jpg', 'png', 'webp', 'avif', 'tiff'] as const

export type GumletMode = (typeof GUMLET_MODES)[number]
export type GumletCrop = (typeof GUMLET_CROPS)[number]
export type GumletFormat = (typeof GUMLET_FORMATS)[number]

export interface ResolvedGumletConfig {
  gumletHost: string
  projectId: string
  dataset: string
}

export interface GumletClientLike {
  config: () => {projectId?: string; dataset?: string}
}

export interface CreateGumletUrlBuilderOptions {
  /** Gumlet source host, with or without protocol. Example: `https://myproject.gumlet.io`. */
  gumletHost: string
  projectId?: string
  dataset?: string
  /** Reads `projectId` and `dataset` when they are not passed directly. */
  client?: GumletClientLike
}

export interface GumletImagePluginConfig {
  /** Gumlet source host. Example: `https://myproject.gumlet.io`. */
  gumletHost: string
  projectId?: string
  dataset?: string
}

export interface ImageSpec {
  source?: SanityImageSource
  width?: number
  height?: number
  format?: GumletFormat
  quality?: number
  blur?: number
  dpr?: number
  mode?: GumletMode
  crop?: GumletCrop
  focalPoint?: {x: number; y: number}
  background?: string
  pad?: number
  flipHorizontal?: boolean
  flipVertical?: boolean
  ignoreImageParams?: boolean
}

export interface GumletUrlBuilder {
  (source: SanityImageSource): GumletUrlBuilder
  image(source: SanityImageSource): GumletUrlBuilder
  width(width: number): GumletUrlBuilder
  height(height: number): GumletUrlBuilder
  size(width: number, height: number): GumletUrlBuilder
  format(format: GumletFormat): GumletUrlBuilder
  /** `auto('format')` is the same as `format('auto')`. */
  auto(mode: 'format'): GumletUrlBuilder
  quality(quality: number): GumletUrlBuilder
  blur(blur: number): GumletUrlBuilder
  dpr(dpr: number): GumletUrlBuilder
  mode(mode: GumletMode): GumletUrlBuilder
  crop(crop: GumletCrop): GumletUrlBuilder
  focalPoint(x: number, y: number): GumletUrlBuilder
  background(color: string): GumletUrlBuilder
  pad(pad: number): GumletUrlBuilder
  flipHorizontal(): GumletUrlBuilder
  flipVertical(): GumletUrlBuilder
  /** Skip the crop and hotspot stored on the Sanity image. */
  ignoreImageParams(): GumletUrlBuilder
  url(): string
  toString(): string
}
