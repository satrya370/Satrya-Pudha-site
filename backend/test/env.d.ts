declare namespace Cloudflare {
  interface Env {
    DB: D1Database
    ARTICLE_API_KEY: string
    ADMIN_PASSWORD: string
    TEST_MIGRATIONS: import('cloudflare:test').D1Migration[]
  }
}
