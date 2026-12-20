import {
  BRANDING_ASSET_DEFINITIONS,
  BRANDING_DIR,
  type BrandingAssetDefinition,
  type BrandingAssets
} from '~/utils/branding'

// 配置有無の確認結果を保持する時間。画像を差し替えてから反映されるまでの最大遅延になる
const CACHE_TTL_MS = 5 * 60 * 1000
// 画像配信先が応答しない場合に画面表示を待たせないための上限
const CHECK_TIMEOUT_MS = 3000

let cache: { value: BrandingAssets; expiresAt: number } | null = null
let inflight: Promise<BrandingAssets> | null = null

/**
 * NUXT_IMAGE_BASE_URL 配下に配置されたブランディング用アセットを確認し、使用するURLを返す。
 * 未配置・確認失敗のものは既定値（public/ 同梱ファイル）になる。
 */
export async function getBrandingAssets(): Promise<BrandingAssets> {
  if (cache && cache.expiresAt > Date.now()) {
    return cache.value
  }
  // キャッシュ切れの直後に同時アクセスが来ても、確認リクエストは1回にまとめる
  if (!inflight) {
    inflight = resolveAll()
      .then((value) => {
        cache = { value, expiresAt: Date.now() + CACHE_TTL_MS }
        return value
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

async function resolveAll(): Promise<BrandingAssets> {
  const baseUrl = useRuntimeConfig().imageBaseUrl.replace(/\/+$/, '')
  const entries = await Promise.all(
    Object.entries(BRANDING_ASSET_DEFINITIONS).map(
      async ([key, def]) => [key, await resolveAsset(baseUrl, def)] as const
    )
  )
  return Object.fromEntries(entries) as unknown as BrandingAssets
}

async function resolveAsset(baseUrl: string, def: BrandingAssetDefinition): Promise<string | null> {
  if (baseUrl) {
    for (const path of [`${BRANDING_DIR}/${def.file}`, ...(def.legacy ?? [])]) {
      const url = `${baseUrl}/${path}`
      if (await exists(url)) {
        return url
      }
    }
  }
  return def.fallback
}

async function exists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(CHECK_TIMEOUT_MS) })
    // 非公開S3をoriginにしたCloudFrontは、存在しないキーに404ではなく403を返すことがあるため 2xx のみを配置済みとみなす
    return res.ok
  } catch {
    // DNS解決失敗（プレースホルダのURLなど）やタイムアウトは未配置として既定値に倒す
    return false
  }
}
