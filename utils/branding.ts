/**
 * ブランディング用アセット（ロゴ・favicon・アプリアイコン）の定義。
 *
 * NUXT_IMAGE_BASE_URL 配下の `branding/` に下表のファイル名で画像を置くと、その画像が使われる。
 * 置かれていなければ public/ に同梱している既定のファイルを使う（ロゴのみ既定なし）。
 * 環境ごとの見た目の差し替えを、コード変更や再ビルドなしで行えるようにするための仕組み。
 *
 * 実際に配置済みかどうかの判定はサーバー側（server/utils/branding.ts）で行い、
 * クライアントは `/api/public/branding` から解決済みのURLを受け取る。
 */

export const BRANDING_DIR = 'branding'

export interface BrandingAssets {
  /** ヘッダー・ログイン画面のロゴ。未配置なら表示しない */
  logo: string | null
  favicon: string
  icon32: string
  icon192: string
  icon512: string
  appleTouchIcon: string
}

export type BrandingAssetKey = keyof BrandingAssets

export interface BrandingAssetDefinition {
  /** `branding/` 配下のファイル名 */
  file: string
  /** 未配置時に使うURL（public/ 配下のパス）。null は既定なし */
  fallback: string | null
  /** 旧配置パス（後方互換）。`branding/` に無い場合に順に確認する */
  legacy?: string[]
}

export const BRANDING_ASSET_DEFINITIONS: Record<BrandingAssetKey, BrandingAssetDefinition> = {
  // 旧仕様では logo/ms-cfd-logo.png 固定だったため、移行前の環境でもロゴが消えないよう残している
  logo: { file: 'logo.png', fallback: null, legacy: ['logo/ms-cfd-logo.png'] },
  favicon: { file: 'favicon.ico', fallback: '/favicon.ico' },
  icon32: { file: 'icon-32.png', fallback: '/icon-32.png' },
  icon192: { file: 'icon-192.png', fallback: '/icon-192.png' },
  icon512: { file: 'icon-512.png', fallback: '/icon-512.png' },
  appleTouchIcon: { file: 'apple-touch-icon.png', fallback: '/apple-touch-icon.png' }
}

/** 何も配置されていない場合の値（サーバーからの取得前・取得失敗時にも使う） */
export const DEFAULT_BRANDING_ASSETS = Object.fromEntries(
  Object.entries(BRANDING_ASSET_DEFINITIONS).map(([key, def]) => [key, def.fallback])
) as unknown as BrandingAssets
