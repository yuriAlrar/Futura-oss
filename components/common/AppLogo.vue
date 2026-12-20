<template>
  <img
    v-if="logoUrl && !loadFailed"
    :src="logoUrl"
    :alt="`${appName} ロゴ`"
    :class="computedClass"
    @error="handleImageError"
  >
</template>

<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  centered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'xl',
  centered: true
})

// ロゴは NUXT_IMAGE_BASE_URL 配下の branding/logo.png に置かれている場合のみ表示する（utils/branding.ts）
const { appName, assets } = useBranding()
const logoUrl = computed(() => assets.value.logo)

// 読み込みに失敗したらリンク切れ画像を出さずに非表示にする。URLが変われば再試行する
const loadFailed = ref(false)
watch(logoUrl, () => {
  loadFailed.value = false
})

// サイズと配置に応じたクラス
const computedClass = computed(() => {
  const sizeClasses = {
    sm: 'h-5',
    md: 'h-6',
    lg: 'h-8',
    xl: 'h-24'
  }

  const baseClass = `${sizeClasses[props.size]} w-auto flex-shrink-0`
  const alignClass = props.centered ? 'mx-auto mb-4' : ''

  return `${baseClass} ${alignClass}`.trim()
})

const handleImageError = () => {
  console.warn('Logo image failed to load:', logoUrl.value)
  loadFailed.value = true
}
</script>
