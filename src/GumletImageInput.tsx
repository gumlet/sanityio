import {type InputProps, type ObjectInputProps, useClient} from 'sanity'

import {createGumletUrlBuilder} from './builder'
import type {GumletImagePluginConfig, SanityImageSource} from './types'

const PREVIEW_WIDTH = 800

export function GumletImageInput(props: ObjectInputProps & {gumlet: GumletImagePluginConfig}) {
  const {gumlet, ...inputProps} = props
  const client = useClient({apiVersion: '2026-11-16'})
  const clientConfig = client.config()
  const projectId = gumlet.projectId || clientConfig.projectId
  const dataset = gumlet.dataset || clientConfig.dataset
  const preview = previewUrl(props.value, gumlet.gumletHost, projectId, dataset)

  return (
    <div style={{display: 'grid', gap: 12}}>
      {props.renderDefault(inputProps)}
      {preview ? (
        <div
          style={{
            border: '1px solid var(--card-border-color)',
            borderRadius: 3,
            display: 'grid',
            gap: 8,
            padding: 12,
          }}
        >
          <div style={{fontSize: 12, fontWeight: 600}}>Gumlet preview</div>
          {preview.url ? (
            <img
              alt=""
              src={preview.url}
              style={{display: 'block', height: 'auto', maxWidth: '100%'}}
            />
          ) : null}
          <div
            style={{
              color: preview.error
                ? 'var(--card-badge-critical-fg-color)'
                : 'var(--card-muted-fg-color)',
              fontSize: 12,
              overflowWrap: 'anywhere',
            }}
          >
            {preview.error || preview.url}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function createInput(gumlet: GumletImagePluginConfig) {
  return function GumletInput(props: InputProps) {
    if (!isImageInput(props)) return props.renderDefault(props)
    return <GumletImageInput {...props} gumlet={gumlet} />
  }
}

function isImageInput(props: InputProps): props is ObjectInputProps {
  const schemaType = props.schemaType as {name?: string; type?: {name?: string}}
  return schemaType.name === 'image' || schemaType.type?.name === 'image'
}

function previewUrl(
  value: unknown,
  gumletHost: string,
  projectId: string | undefined,
  dataset: string | undefined,
): {url: string; error?: string} | null {
  if (!hasAsset(value)) return null
  if (!projectId || !dataset) {
    return {url: '', error: 'Gumlet preview needs a Sanity projectId and dataset.'}
  }

  try {
    const url = createGumletUrlBuilder({gumletHost, projectId, dataset})(value)
      .width(PREVIEW_WIDTH)
      .format('auto')
      .url()
    return {url}
  } catch (error) {
    return {
      url: '',
      error: error instanceof Error ? error.message : 'Could not build a Gumlet URL.',
    }
  }
}

function hasAsset(value: unknown): value is SanityImageSource {
  if (!value || typeof value !== 'object') return false
  const asset = (value as {asset?: {_ref?: unknown; _id?: unknown}}).asset
  return typeof asset?._ref === 'string' || typeof asset?._id === 'string'
}
