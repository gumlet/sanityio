import {definePlugin} from 'sanity'

import {createInput} from './GumletImageInput'
import type {GumletImagePluginConfig} from './types'

export type {GumletImagePluginConfig} from './types'

/**
 * Shows the Gumlet delivery URL under each image field.
 *
 * The frontend still builds its own URLs with `createGumletUrlBuilder`.
 * Point the Gumlet source at `https://cdn.sanity.io` before expecting the preview to load.
 *
 * @public
 */
export const gumletImage = definePlugin<GumletImagePluginConfig>((config) => {
  if (!config?.gumletHost?.trim()) {
    throw new Error('gumletImage() requires gumletHost.')
  }

  const GumletInput = createInput(config)

  return {
    name: 'gumlet-image',
    form: {
      components: {
        input: GumletInput,
      },
    },
  }
})
