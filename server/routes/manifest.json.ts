import { getBrandingAssets } from '~/server/utils/branding'

/**
 * Web App Manifest。
 * サービス名とアイコンを環境ごとに差し替えるため、public/ の静的ファイルではなくここで生成する。
 */
export default defineEventHandler(async (event) => {
  const { appName, appShortName } = useRuntimeConfig().public
  const assets = await getBrandingAssets()

  setResponseHeader(event, 'Content-Type', 'application/manifest+json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')

  return {
    name: appName,
    short_name: appShortName,
    description: appName,
    start_url: '/',
    display: 'standalone',
    background_color: '#163a5c',
    theme_color: '#163a5c',
    icons: [
      { src: assets.icon192, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: assets.icon512, sizes: '512x512', type: 'image/png', purpose: 'any' }
    ]
  }
})
