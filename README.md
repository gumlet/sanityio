# sanity-plugin-gumlet

Build [Gumlet](https://www.gumlet.com/) image URLs from Sanity image fields. Sanity keeps the original file. Gumlet fetches it from `https://cdn.sanity.io` and applies resize, crop, and format.

The editor crop and hotspot are preserved. The builder turns them into Gumlet's `extract` parameter, using the same window as `@sanity/image-url`.

## Create a Gumlet source

In the Gumlet dashboard, create an image source:

| Field       | Value                   |
| ----------- | ----------------------- |
| Source type | Web Folder              |
| Base URL    | `https://cdn.sanity.io` |
| Subdomain   | `myproject.gumlet.io`   |

Confirm a real Sanity image loads through that host before using the plugin:

```text
https://myproject.gumlet.io/images/<projectId>/<dataset>/<assetId>-<width>x<height>.<ext>
```

A `200` response with an image `content-type` means the source can fetch the Sanity file. Use that host as `gumletHost` below.

## Install

Run this in the app that will import the plugin. A Studio and a separate frontend each need their own install.

```bash
npm install sanity-plugin-gumlet
```

In a Studio, run it in the directory that contains `sanity.config.ts`. The URL builder has no required dependencies. The Studio preview uses `sanity`, `react`, and `react-dom`, which a Studio already has.

## Use it in Studio

Add the plugin in `sanity.config.ts`. `projectId` and `dataset` are read from the Studio config.

```ts
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {gumletImage} from 'sanity-plugin-gumlet/studio'

export default defineConfig({
  name: 'default',
  title: 'My project',
  projectId: 'abc123',
  dataset: 'production',
  plugins: [
    structureTool(),
    gumletImage({
      gumletHost: 'https://myproject.gumlet.io',
    }),
  ],
  schema: {
    types: schemaTypes,
  },
})
```

Keep using a normal image field. The plugin adds a Gumlet preview and the delivery URL under every image input.

```ts
import {defineField, defineType} from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string'}),
    defineField({
      name: 'mainImage',
      type: 'image',
      options: {hotspot: true},
    }),
  ],
})
```

Start the Studio, open a document, and upload an image:

```bash
npm run dev
```

The preview requests a URL like:

```text
https://myproject.gumlet.io/images/abc123/production/<assetId>-<width>x<height>.jpg?width=800&format=auto
```

Pass `projectId` or `dataset` in `gumletImage()` only when they should differ from the Studio client.

## Use it on the frontend

Install the package in the frontend, then build URLs from the image value returned by your query (`asset`, `crop`, and `hotspot`).

```bash
npm install sanity-plugin-gumlet
```

```ts
import {createGumletUrlBuilder} from 'sanity-plugin-gumlet'

export const urlFor = createGumletUrlBuilder({
  gumletHost: 'https://myproject.gumlet.io',
  projectId: 'abc123',
  dataset: 'production',
})
```

`projectId` and `dataset` can come from a Sanity client instead:

```ts
createGumletUrlBuilder({
  gumletHost: 'https://myproject.gumlet.io',
  client: sanityClient,
})
```

```tsx
<img src={urlFor(post.mainImage).width(800).format('auto').url()} alt={post.mainImage.alt ?? ''} />
```

`urlFor(image)` and `urlFor.image(image)` do the same thing. `url()` and `toString()` both return the URL.

### Builder options

| Option       | Required | Meaning                                                          |
| ------------ | -------- | ---------------------------------------------------------------- |
| `gumletHost` | yes      | `https://myproject.gumlet.io`. A protocol is added when missing. |
| `projectId`  | yes      | Sanity project id. Not stored inside the asset id.               |
| `dataset`    | yes      | Sanity dataset, usually `production`.                            |
| `client`     | no       | Object with `config()` returning `projectId` and `dataset`.      |

### Chain methods

| Method                                                                        | Gumlet parameter                      |
| ----------------------------------------------------------------------------- | ------------------------------------- |
| `width(n)`, `height(n)`, `size(w, h)`                                         | `width`, `height`                     |
| `format('auto' \| 'jpeg' \| 'jpg' \| 'png' \| 'webp' \| 'avif' \| 'tiff')`    | `format`                              |
| `auto('format')`                                                              | `format=auto`                         |
| `quality(n)`                                                                  | `quality`                             |
| `blur(n)`                                                                     | `blur`                                |
| `dpr(n)`                                                                      | `dpr` (omitted when `1`)              |
| `mode('fit' \| 'crop' \| 'stretch' \| 'min' \| 'max' \| 'fill' \| 'fillmax')` | `mode`                                |
| `crop('focalpoint' \| 'smart' \| 'entropy' \| 'faces' \| 'center' \| ...)`    | `crop`                                |
| `focalPoint(x, y)`                                                            | `mode=crop&crop=focalpoint&fp-x&fp-y` |
| `background('#fff')`                                                          | `bg`                                  |
| `pad(n)`                                                                      | `pad`                                 |
| `flipHorizontal()`, `flipVertical()`                                          | `flip=h`, `flip=v`, or `flip=hv`      |
| `ignoreImageParams()`                                                         | skips the editor crop and hotspot     |

Calling `mode`, `crop`, or `focalPoint` skips the automatic editor crop, matching `@sanity/image-url`.

An asset id looks like `image-<id>-2000x1333-jpg`. The delivered file is:

```text
https://myproject.gumlet.io/images/<projectId>/<dataset>/<id>-2000x1333.jpg?width=800
```

## Develop

```bash
npm test
npm run build
```

`npm test` covers the URL cases: width only, editor crop, hotspot, explicit focal point, and rejected input. A live check still needs your Gumlet host:

```bash
curl -sI "<url from the builder>"
```
