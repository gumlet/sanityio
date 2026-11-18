/// <reference types="node" />
import assert from 'node:assert/strict'
import {describe, it} from 'node:test'

import {createGumletUrlBuilder} from './builder'

const assetId = 'image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333-jpg'
const squareId = 'image-abc-1000x1000-jpg'
const base = 'https://myproject.gumlet.io/images/abc123/production'

const urlFor = createGumletUrlBuilder({
  gumletHost: 'https://myproject.gumlet.io/',
  projectId: 'abc123',
  dataset: 'production',
})

void describe('createGumletUrlBuilder', () => {
  void it('builds a Gumlet URL from an asset id', () => {
    assert.equal(
      urlFor(assetId).width(800).url(),
      `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?width=800`,
    )
  })

  void it('accepts a host without a protocol and a Sanity client', () => {
    const builder = createGumletUrlBuilder({
      gumletHost: 'myproject.gumlet.io',
      client: {config: () => ({projectId: 'abc123', dataset: 'production'})},
    })
    assert.equal(
      builder.image(assetId).width(400).toString(),
      `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?width=400`,
    )
  })

  void it('turns the editor crop into extract pixels', () => {
    const url = urlFor({
      asset: {_ref: assetId},
      crop: {left: 0.1, right: 0.1, top: 0, bottom: 0},
    })
      .width(800)
      .url()

    assert.equal(
      url,
      `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?extract=200,0,1600,1333&width=800`,
    )
  })

  void it('centers a locked aspect ratio on the hotspot', () => {
    const url = urlFor({
      asset: {_ref: squareId},
      hotspot: {x: 0.2, y: 0.8, width: 1, height: 1},
    })
      .width(200)
      .height(100)
      .url()

    assert.equal(url, `${base}/abc-1000x1000.jpg?extract=0,500,1000,500&width=200&height=100`)
  })

  void it('uses the default hotspot when both dimensions are set', () => {
    const url = urlFor(squareId).size(200, 100).url()
    assert.equal(url, `${base}/abc-1000x1000.jpg?extract=0,250,1000,500&width=200&height=100`)
  })

  void it('passes format, quality, and auto format', () => {
    assert.equal(
      urlFor(assetId).width(800).format('auto').quality(70).url(),
      `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?width=800&format=auto&quality=70`,
    )
    assert.equal(
      urlFor(assetId).auto('format').url(),
      `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?format=auto`,
    )
  })

  void it('parses a Sanity CDN url', () => {
    const url = urlFor(
      'https://cdn.sanity.io/images/abc123/production/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?w=10',
    )
      .width(100)
      .url()
    assert.equal(url, `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?width=100`)
  })

  void it('skips the editor crop when asked', () => {
    const url = urlFor({
      asset: {_ref: assetId},
      crop: {left: 0.1, right: 0.1, top: 0, bottom: 0},
    })
      .ignoreImageParams()
      .width(800)
      .url()
    assert.equal(url, `${base}/Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x1333.jpg?width=800`)
  })

  void it('maps an explicit focal point onto Gumlet crop params', () => {
    const url = urlFor(squareId).focalPoint(0.2, 0.8).width(200).height(100).url()
    assert.equal(
      url,
      `${base}/abc-1000x1000.jpg?width=200&height=100&mode=crop&crop=focalpoint&fp-x=0.2&fp-y=0.8`,
    )
  })

  void it('returns a placeholder while an upload is in progress', () => {
    assert.match(urlFor({_upload: {}, asset: {}}).url(), /^data:image\/png/)
  })

  void it('rejects a missing image, a bad id, and a missing project', () => {
    assert.throws(() => urlFor.url(), /No image provided/)
    assert.throws(() => urlFor('not-an-asset').url(), /Malformed asset/)
    assert.throws(
      () => createGumletUrlBuilder({gumletHost: 'https://myproject.gumlet.io'}),
      /projectId and dataset/,
    )
  })
})
