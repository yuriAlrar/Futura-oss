import type { AuthUser } from '~/types'

/**
 * 本人確認書類（免許証）画像の保存場所と配信URLの規則。
 *
 * 画像は個人情報のため、S3 から CloudFront 経由で公開せず、
 * `/api/images/profile-images/{userId}/{file}` で認可を確認したうえでサーバーから返す。
 * DynamoDB の profile_image_url にはこの相対URLを保存する（ドメインに依存させないため）。
 */

export const PROFILE_IMAGE_PREFIX = 'profile-images'

// Cognito の sub（UUID）。パスに埋め込むため、想定外の文字は受け付けない
const USER_ID_PATTERN = /^[0-9a-f-]{36}$/i
// `{epochミリ秒}.{拡張子}`。以前はクライアントのファイル名から拡張子を取っていたため
// （.jpeg / .JPG 等）、既存データも読めるよう拡張子は英数字であれば受け付ける
const FILE_NAME_PATTERN = /^\d+\.[A-Za-z0-9]{1,10}$/

// 本人以外で閲覧できるのは、ユーザー詳細や承認画面で書類を確認する管理者のみ
const VIEW_OTHERS_PERMISSIONS = ['user:read', 'profile:approve']

const EXTENSION_BY_CONTENT_TYPE: Record<string, 'jpg' | 'png'> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png'
}

export const isAllowedProfileImageContentType = (contentType: string): boolean =>
  contentType in EXTENSION_BY_CONTENT_TYPE

/**
 * 保存するS3キーを決める。拡張子はクライアントのファイル名ではなく、検証済みの Content-Type から決める
 * （ファイル名をそのまま使うと .html 等の任意の拡張子で保存できてしまうため）。
 */
export const buildProfileImageKey = (userId: string, contentType: string): string => {
  const extension = EXTENSION_BY_CONTENT_TYPE[contentType]
  if (!extension) {
    throw new Error(`Unsupported content type: ${contentType}`)
  }
  return `${PROFILE_IMAGE_PREFIX}/${userId}/${Date.now()}.${extension}`
}

export const toProfileImageUrl = (key: string): string => `/api/images/${key}`

/** ルートパラメータを検証し、S3キーを返す。不正な値なら null */
export const resolveProfileImageKey = (userId: string | undefined, file: string | undefined): string | null => {
  if (!userId || !file || !USER_ID_PATTERN.test(userId) || !FILE_NAME_PATTERN.test(file)) {
    return null
  }
  return `${PROFILE_IMAGE_PREFIX}/${userId}/${file}`
}

export const canViewProfileImage = (user: AuthUser, ownerUserId: string): boolean =>
  user.user_id === ownerUserId || VIEW_OTHERS_PERMISSIONS.some(p => user.permissions.includes(p))

/**
 * 配信時の Content-Type。アップロード時に検証して S3 に保存した値を使い、
 * 想定外の値なら null（配信しない）とする。拡張子は旧データでは信用できないため使わない。
 */
export const normalizeProfileImageContentType = (contentType: string | undefined): string | null => {
  const extension = contentType ? EXTENSION_BY_CONTENT_TYPE[contentType] : undefined
  if (!extension) {
    return null
  }
  return extension === 'png' ? 'image/png' : 'image/jpeg'
}
