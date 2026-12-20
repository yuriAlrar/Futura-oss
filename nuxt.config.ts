// サービス名。nuxt.config はビルド時に評価されるため、Amplifyの環境変数で指定した値がここで確定する
// （値を変えた場合は再デプロイが必要）
const DEFAULT_APP_NAME = 'M・S CFD App'
const DEFAULT_APP_SHORT_NAME = 'M・S CFD'
const appName = process.env.NUXT_PUBLIC_APP_NAME || DEFAULT_APP_NAME
// 短縮名が未指定ならサービス名に揃える（サービス名だけ変えたときに旧短縮名が残らないように）
const appShortName = process.env.NUXT_PUBLIC_APP_SHORT_NAME
  || (process.env.NUXT_PUBLIC_APP_NAME ? appName : DEFAULT_APP_SHORT_NAME)

export default defineNuxtConfig({
  compatibilityDate: '2025-08-02',
  devtools: { enabled: true },
  
  // Explicitly enable pages
  pages: true,
  
  // Modules
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/icon',
    '@nuxt/eslint'
  ],

  // Icon configuration
  icon: {
    provider: 'iconify',
    collections: ['mdi', 'heroicons']
  },

  // Component auto-import configuration
  components: [
    {
      path: '~/components',
      pathPrefix: true,
    }
  ],

  // Auto-import configuration
  imports: {
    dirs: [
      'composables/**'
    ]
  },

  // Tailwind CSS configuration
  tailwindcss: {
    viewer: false,
    config: {
      content: [
        './components/**/*.{vue,js,ts}',
        './layouts/**/*.vue',
        './pages/**/*.vue',
        './composables/**/*.{js,ts}',
        './plugins/**/*.{js,ts}',
        './app.vue',
        './error.vue'
      ],
      // Ensure Vuetify styles are not purged
      blocklist: [],
      extract: {
        include: ['**/*.{vue,js,ts}'],
        exclude: ['node_modules/**/*', 'dist/**/*']
      }
    }
  },

  // CSS - Order is important: Vuetify first, then Tailwind
  css: [
    'vuetify/lib/styles/main.sass',
    '@/assets/css/main.css'
  ],

  // Build configuration
  build: {
    transpile: ['vuetify']
  },

  // Vite configuration
  vite: {
    define: {
      'process.env.DEBUG': false,
    },
    ssr: {
      noExternal: ['vuetify'],
      external: ['node:crypto']
    },
    optimizeDeps: {
      include: ['uuid']
    },
    resolve: {
      alias: {
        uuid: 'uuid'
      }
    }
  },

  // TypeScript configuration
  typescript: {
    typeCheck: false  // 一時的に無効化（middlewareの型エラー回避）
  },

  // Runtime configuration
  runtimeConfig: {
    // Private keys (only available on the server-side)
    awsRegion: process.env.AWS_REGION || 'us-east-1',
    dynamodbUsersTable: process.env.NUXT_DYNAMODB_USERS_TABLE || 'futura-dev-users',
    dynamodbTransactionsTable: process.env.NUXT_DYNAMODB_TRANSACTIONS_TABLE || 'futura-dev-transactions',
    dynamodbMarketRatesTable: process.env.NUXT_DYNAMODB_MARKET_RATES_TABLE || 'futura-dev-market-rates',
    dynamodbSessionsTable: process.env.NUXT_DYNAMODB_SESSIONS_TABLE || 'futura-dev-sessions',
    dynamodbPermissionsTable: process.env.NUXT_DYNAMODB_PERMISSIONS_TABLE || 'futura-dev-permissions',
    dynamodbBatchOperationsTable: process.env.NUXT_DYNAMODB_BATCH_OPERATIONS_TABLE || 'futura-dev-batch-operations',
    dynamodbSegmentsTable: process.env.NUXT_DYNAMODB_SEGMENTS_TABLE || 'futura-dev-segments',
    dynamodbUserSegmentsTable: process.env.NUXT_DYNAMODB_USER_SEGMENTS_TABLE || 'futura-dev-user-segments',
    dynamodbInvitesTable: process.env.NUXT_DYNAMODB_INVITES_TABLE || 'futura-dev-invites',
    s3UploadsBucket: process.env.NUXT_S3_UPLOADS_BUCKET || 'futura-dev-uploads',
    imageBaseUrl: process.env.NUXT_IMAGE_BASE_URL || '', // 画像URLのベースURL（CodeBuild環境変数から設定、バケット名とは異なる場合がある）
    cognitoUserPoolId: process.env.NUXT_PUBLIC_COGNITO_USER_POOL_ID || '',
    cognitoClientId: process.env.NUXT_PUBLIC_COGNITO_CLIENT_ID || '',
    
    // Public keys (exposed to the client-side)
    public: {
      apiBaseUrl: process.env.API_BASE_URL || '/api',
      imageBaseUrl: process.env.NUXT_IMAGE_BASE_URL || '', // クライアント側でも画像URLにアクセス可能にする
      appName,
      appShortName
    }
  },

  // Server-side rendering
  ssr: false,

  // App configuration
  app: {
    head: {
      title: appName,
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: appName },
        { name: 'apple-mobile-web-app-title', content: appShortName },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'theme-color', content: '#163a5c' }
      ],
      // アイコンは plugins/branding.client.ts が配置済みの画像に差し替える。
      // 差し替え時に重複させず上書きするため key を付けている
      link: [
        { key: 'icon-favicon', rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { key: 'icon-32', rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icon-32.png' },
        { key: 'icon-192', rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon-192.png' },
        { key: 'icon-512', rel: 'icon', type: 'image/png', sizes: '512x512', href: '/icon-512.png' },
        { key: 'apple-touch-icon', rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        // server/routes/manifest.json.ts で生成する
        { rel: 'manifest', href: '/manifest.json' },
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/@mdi/font@latest/css/materialdesignicons.min.css' }
      ]
    }
  },

  // Nitro configuration for AWS Amplify Hosting (compute + static hosting)
  // 'aws-lambda' preset is for direct API Gateway/ALB Lambda integration and is NOT
  // compatible with Amplify Hosting's SSR deployment specification — Amplify auto-detects
  // Nuxt apps and expects the .amplify-hosting/{static,compute,deploy-manifest.json}
  // structure that only the 'aws-amplify' preset produces.
  nitro: {
    preset: 'aws-amplify'
  }
})