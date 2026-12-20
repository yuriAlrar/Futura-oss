import { DEFAULT_BRANDING_ASSETS, type BrandingAssets } from '~/utils/branding'

/**
 * サービス名とブランディング用アセット（ロゴ・アイコン）を参照する。
 * アセットは plugins/branding.client.ts がサーバーから取得して更新する。
 */
export const useBranding = () => {
  const { appName, appShortName } = useRuntimeConfig().public
  const assets = useState<BrandingAssets>('branding-assets', () => ({ ...DEFAULT_BRANDING_ASSETS }))

  return {
    appName: appName as string,
    appShortName: appShortName as string,
    assets: readonly(assets),
    setAssets: (value: BrandingAssets) => {
      assets.value = value
    }
  }
}
