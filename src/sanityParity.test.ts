/// <reference types="node" />
import assert from 'node:assert/strict'
import {describe, it} from 'node:test'
import {createImageUrlBuilder} from '@sanity/image-url'

import {createGumletUrlBuilder} from './builder'
import type {GumletUrlBuilder, SanityImageSource} from './types'

const projectId = 'abc123'
const dataset = 'production'
const assetId = 'image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333-jpg'
const squareId = 'image-abc-1000x1000-jpg'

const sanity = createImageUrlBuilder({projectId, dataset})
const gumlet = createGumletUrlBuilder({
  gumletHost: 'https://myproject.gumlet.io',
  projectId,
  dataset,
})

interface Frame {
  path: string
  extract: string | null
  width: string | null
  height: string | null
  fpX: string | null
  fpY: string | null
}

function frame(url: string): Frame {
  const parsed = new URL(url)
  return {
    path: parsed.pathname,
    extract: parsed.searchParams.get('rect') ?? parsed.searchParams.get('extract'),
    width: parsed.searchParams.get('w') ?? parsed.searchParams.get('width'),
    height: parsed.searchParams.get('h') ?? parsed.searchParams.get('height'),
    fpX: parsed.searchParams.get('fp-x'),
    fpY: parsed.searchParams.get('fp-y'),
  }
}

function sameFrame(source: SanityImageSource, apply: (builder: GumletUrlBuilder) => GumletUrlBuilder) {
  const sanityUrl = apply(sanity.image(source) as unknown as GumletUrlBuilder).url()
  const gumletUrl = apply(gumlet(source)).url()
  assert.deepEqual(frame(gumletUrl), frame(sanityUrl), `\nGumlet: ${gumletUrl}\nSanity: ${sanityUrl}`)
}

void describe('Sanity image-url parity', () => {
  void it('matches width-only output', () => {
    sameFrame(assetId, (builder) => builder.width(800))
  })

  void it('matches an editor crop', () => {
    sameFrame(
      {asset: {_ref: assetId}, crop: {left: 0.1, right: 0.1, top: 0, bottom: 0}},
      (builder) => builder.width(800),
    )
  })

  void it('matches a default hotspot crop', () => {
    sameFrame(squareId, (builder) => builder.width(200).height(100))
  })

  void it('matches a custom hotspot crop', () => {
    sameFrame(
      {asset: {_ref: squareId}, hotspot: {x: 0.2, y: 0.8, width: 1, height: 1}},
      (builder) => builder.width(200).height(100),
    )
  })

  void it('matches ignoreImageParams', () => {
    sameFrame(
      {asset: {_ref: assetId}, crop: {left: 0.25, right: 0.25, top: 0.1, bottom: 0.1}},
      (builder) => builder.ignoreImageParams().width(640).height(360),
    )
  })

  void it('matches an explicit focal point', () => {
    sameFrame(squareId, (builder) => builder.focalPoint(0.2, 0.8).width(200).height(100))
  })
})
