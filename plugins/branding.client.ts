import type { BrandingAssets } from '~/utils/branding'

/**
 * サービス名をページタイトルに付与し、配置済みのブランディング用アセットでアイコンを差し替える。
 */
export default defineNuxtPlugin(() => {
  const { appName, assets, setAssets } = useBranding()
  const logger = useLogger({ prefix: '[BRANDING]' })

  useHead({
    // 各ページは「ダッシュボード」のように画面名だけを title に指定する
    titleTemplate: (title?: string) => (title && title !== appName ? `${title} - ${appName}` : appName),
    // key は nuxt.config.ts の app.head と揃え、既定のアイコンを上書きする
    link: computed(() => [
      { key: 'icon-favicon', rel: 'icon', type: 'image/x-icon', href: assets.value.favicon },
      { key: 'icon-32', rel: 'icon', type: 'image/png', sizes: '32x32', href: assets.value.icon32 },
      { key: 'icon-192', rel: 'icon', type: 'image/png', sizes: '192x192', href: assets.value.icon192 },
      { key: 'icon-512', rel: 'icon', type: 'image/png', sizes: '512x512', href: assets.value.icon512 },
      { key: 'apple-touch-icon', rel: 'apple-touch-icon', href: assets.value.appleTouchIcon }
    ])
  })

  // 画面の表示を待たせないよう、取得は待たずに進める。
  // 失敗しても既定のアイコンのまま使えるので、警告にとどめる
  $fetch<{ success: boolean; data?: BrandingAssets }>('/api/public/branding')
    .then((res) => {
      if (res.success && res.data) {
        setAssets(res.data)
      }
    })
    .catch((error) => {
      logger.warn('ブランディング用アセットの取得に失敗しました。既定のアイコンを使用します:', error)
    })
})
