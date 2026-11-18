import {
  GUMLET_CROPS,
  GUMLET_FORMATS,
  GUMLET_MODES,
  type CreateGumletUrlBuilderOptions,
  type GumletCrop,
  type GumletFormat,
  type GumletMode,
  type GumletUrlBuilder,
  type ImageSpec,
  type ResolvedGumletConfig,
  type SanityImageSource,
} from './types'
import {urlForImage} from './urlForImage'

/**
 * Create a builder that turns a Sanity image into a Gumlet URL.
 *
 * The Gumlet source must be a Web Folder whose base URL is `https://cdn.sanity.io`.
 *
 * @public
 */
export function createGumletUrlBuilder(options: CreateGumletUrlBuilderOptions): GumletUrlBuilder {
  const fromClient = options.client?.config()
  const projectId = options.projectId || fromClient?.projectId
  const dataset = options.dataset || fromClient?.dataset

  if (!options.gumletHost?.trim()) {
    throw new Error('createGumletUrlBuilder() requires gumletHost.')
  }
  if (!projectId || !dataset) {
    throw new Error(
      'createGumletUrlBuilder() requires projectId and dataset, either directly or on client.config().',
    )
  }

  return createBuilder({gumletHost: normalizeHost(options.gumletHost), projectId, dataset}, {})
}

function createBuilder(config: ResolvedGumletConfig, spec: ImageSpec): GumletUrlBuilder {
  const next = (patch: Partial<ImageSpec>) => createBuilder(config, {...spec, ...patch})

  function builder(source: SanityImageSource) {
    return next({source})
  }

  return Object.assign(builder, {
    image: (source: SanityImageSource) => next({source}),
    width: (width: number) => next({width: finite('width', width)}),
    height: (height: number) => next({height: finite('height', height)}),
    size: (width: number, height: number) =>
      next({width: finite('width', width), height: finite('height', height)}),
    format: (format: GumletFormat) => next({format: oneOf('format', format, GUMLET_FORMATS)}),
    auto: (mode: 'format') => {
      if (mode !== 'format') {
        throw new Error(`Invalid auto mode "${String(mode)}". Expected "format".`)
      }
      return next({format: 'auto'})
    },
    quality: (quality: number) => next({quality: finite('quality', quality)}),
    blur: (blur: number) => next({blur: finite('blur', blur)}),
    dpr: (dpr: number) => next({dpr: finite('dpr', dpr)}),
    mode: (mode: GumletMode) => next({mode: oneOf('mode', mode, GUMLET_MODES)}),
    crop: (crop: GumletCrop) => next({crop: oneOf('crop', crop, GUMLET_CROPS)}),
    focalPoint: (x: number, y: number) =>
      next({focalPoint: {x: finite('fp-x', x), y: finite('fp-y', y)}}),
    background: (color: string) => next({background: color}),
    pad: (pad: number) => next({pad: finite('pad', pad)}),
    flipHorizontal: () => next({flipHorizontal: true}),
    flipVertical: () => next({flipVertical: true}),
    ignoreImageParams: () => next({ignoreImageParams: true}),
    url: () => urlForImage(config, spec),
    toString: () => urlForImage(config, spec),
  })
}

function normalizeHost(host: string): string {
  const trimmed = host.trim().replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function finite(label: string, value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`)
  }
  return value
}

function oneOf<T extends string>(label: string, value: T, allowed: readonly T[]): T {
  if (!allowed.includes(value)) {
    throw new Error(`Invalid ${label} "${value}". Expected one of: ${allowed.join(', ')}.`)
  }
  return value
}
