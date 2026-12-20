import { GetObjectCommand } from '@aws-sdk/client-s3'
import { createS3Client } from '~/server/utils/client-factory'
import {
  canViewProfileImage,
  normalizeProfileImageContentType,
  resolveProfileImageKey
} from '~/server/utils/profile-images'
import { useLogger } from '~/composables/useLogger'

/**
 * 本人確認書類（免許証）画像を返す。
 * 閲覧できるのは本人と、書類を確認する権限を持つ管理者のみ（server/utils/profile-images.ts）。
 * <img> は同一オリジンのためセッションCookieが自動で送られ、画面側で認証を意識する必要はない。
 */
export default defineEventHandler(async (event) => {
  const logger = useLogger({ prefix: '[ProfileImage]' })
  const currentUser = await requireAuth(event)

  const userId = getRouterParam(event, 'userId')
  const file = getRouterParam(event, 'file')
  const key = resolveProfileImageKey(userId, file)
  if (!key || !userId || !file) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  if (!canViewProfileImage(currentUser, userId)) {
    logger.warn(`画像の閲覧権限がありません: ${currentUser.email} -> ${key}`)
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  const config = useRuntimeConfig()
  try {
    const object = await createS3Client().send(new GetObjectCommand({
      Bucket: config.s3UploadsBucket,
      Key: key
    }))
    const contentType = normalizeProfileImageContentType(object.ContentType)
    const body = await object.Body?.transformToByteArray()
    if (!body || !contentType) {
      throw createError({ statusCode: 404, statusMessage: 'Not Found' })
    }

    setResponseHeaders(event, {
      // 画像以外として解釈されないよう、検証済みの Content-Type に固定し、ブラウザの推測もさせない
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline',
      // 個人情報のため、CDNや共有キャッシュ・ブラウザのディスクに残さない
      'Cache-Control': 'private, no-store'
    })
    return Buffer.from(body)
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error
    }
    if (error instanceof Error && error.name === 'NoSuchKey') {
      throw createError({ statusCode: 404, statusMessage: 'Not Found' })
    }
    logger.error('画像の取得に失敗しました:', error)
    throw createError({ statusCode: 500, statusMessage: 'Failed to load image' })
  }
})
