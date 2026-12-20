import { getBrandingAssets } from '~/server/utils/branding'

/**
 * ブランディング用アセット（ロゴ・favicon等）の解決済みURLを返す。
 * ログイン画面でもロゴを出すため認証不要（/api/public/ は権限ミドルウェアの対象外）。
 */
export default defineEventHandler(async (event) => {
  const assets = await getBrandingAssets()
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')
  return { success: true, data: assets }
})
