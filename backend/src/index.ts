import { Hono } from 'hono'
import type { Context } from 'hono'
import { createSessionCookie, verifySession } from './lib/session'

type Bindings = {
  DB: D1Database
  ARTICLE_API_KEY: string
  ADMIN_PASSWORD: string
}

type ArticleRow = {
  id: number
  slug: string
  title: string
  content: string
  meta_description: string
  category: string
  tags: string
  status: 'draft' | 'published'
  geo_score: number | null
  faq_schema: string | null
  created_at: string
  updated_at: string
}

type ArticleResponse = {
  id: number
  slug: string
  title: string
  content: string
  meta_description: string
  category: string
  tags: string[]
  status: 'draft' | 'published'
  geo_score: number | null
  faq_schema: { question: string; answer: string }[] | null
  created_at: string
  updated_at: string
}

const VALID_CATEGORIES = [
  'Classical & Modern Philosophy',
  'Philosophy of Science',
  'Psychological Opinion & Perspective',
]

function parseArticleFull(row: ArticleRow): ArticleResponse {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    content: row.content,
    meta_description: row.meta_description,
    category: row.category,
    tags: JSON.parse(row.tags),
    status: row.status,
    geo_score: row.geo_score,
    faq_schema: row.faq_schema ? JSON.parse(row.faq_schema) : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function parseArticlePublic(row: ArticleRow): Omit<ArticleResponse, 'geo_score'> {
  const { geo_score: _, ...rest } = parseArticleFull(row)
  return rest
}

function validateCategory(category: unknown): category is string {
  return typeof category === 'string' && VALID_CATEGORIES.includes(category)
}

function validateTags(tags: unknown): tags is string[] {
  return Array.isArray(tags) && tags.every((t) => typeof t === 'string')
}

function validateStatus(status: unknown): status is 'draft' | 'published' {
  return status === 'draft' || status === 'published'
}

function parseFaqSchema(faq: unknown): string | null {
  if (faq == null) return null
  if (Array.isArray(faq)) return JSON.stringify(faq)
  return null
}

function publicCors(c: Context) {
  const origin = c.req.header('Origin')
  const allowed = ['https://satryapudja.site', 'http://localhost:4321']
  if (origin && allowed.includes(origin)) {
    c.header('Access-Control-Allow-Origin', origin)
  }
  c.header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  c.header('Access-Control-Allow-Headers', 'Content-Type')
}

const app = new Hono<{ Bindings: Bindings }>()

// ---- Public endpoints (CP002) ----

app.get('/api/health', (c) => c.text('ok'))

app.post('/api/articles', async (c) => {
  const apiKey = c.req.header('X-API-Key')
  if (!apiKey || apiKey !== c.env.ARTICLE_API_KEY) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  let body: Record<string, unknown>
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const { slug, title, content, meta_description, category, tags, status, geo_score, faq_schema } = body

  const missing = ['slug', 'title', 'content', 'meta_description'].filter(
    (f) => !body[f] || typeof body[f] !== 'string',
  )
  if (missing.length > 0) {
    return c.json({ error: `${missing[0]} is required and must be a string` }, 400)
  }

  if (!validateCategory(category)) {
    return c.json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` }, 400)
  }

  if (!validateTags(tags)) {
    return c.json({ error: 'tags must be an array of strings' }, 400)
  }

  const articleStatus = status === 'published' ? 'published' : 'draft'
  const geoScore = geo_score != null ? Number(geo_score) : null
  const faqJson = parseFaqSchema(faq_schema)
  const tagsJson = JSON.stringify(tags)
  const now = new Date().toISOString()

  try {
    const insert = await c.env.DB.prepare(
      `INSERT INTO articles (slug, title, content, meta_description, category, tags, status, geo_score, faq_schema, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(slug, title, content, meta_description, category, tagsJson, articleStatus, geoScore, faqJson, now, now)
      .run()

    if (!insert.success) {
      return c.json({ error: 'Failed to create article' }, 500)
    }

    const row = await c.env.DB.prepare('SELECT * FROM articles WHERE id = ?')
      .bind(insert.meta.last_row_id)
      .first<ArticleRow>()

    if (!row) {
      return c.json({ error: 'Article created but could not be retrieved' }, 500)
    }

    return c.json(parseArticleFull(row), 201)
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('UNIQUE')) {
      return c.json({ error: 'Article with this slug already exists' }, 409)
    }
    console.error('POST /api/articles error:', err)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

app.get('/api/articles', async (c) => {
  publicCors(c)

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM articles WHERE status = 'published' ORDER BY created_at DESC",
  ).all<ArticleRow>()

  return c.json(results.map(parseArticlePublic))
})

app.get('/api/articles/:slug', async (c) => {
  publicCors(c)

  const slug = c.req.param('slug')
  const row = await c.env.DB.prepare(
    "SELECT * FROM articles WHERE slug = ? AND status = 'published'",
  )
    .bind(slug)
    .first<ArticleRow>()

  if (!row) {
    return c.json({ error: 'Not found' }, 404)
  }

  return c.json(parseArticlePublic(row))
})

app.options('/api/articles', (c) => {
  publicCors(c)
  return c.body(null, 204)
})

app.options('/api/articles/:slug', (c) => {
  publicCors(c)
  return c.body(null, 204)
})

// ---- Admin endpoints (CP003) ----

async function adminAuth(c: Context): Promise<Response | undefined> {
  const cookie = c.req.header('Cookie') ?? null
  const valid = await verifySession(cookie, c.env.ADMIN_PASSWORD)
  if (!valid) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
}

app.post('/api/admin/login', async (c) => {
  let body: Record<string, unknown>
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const password = body.password
  if (!password || typeof password !== 'string' || password.length === 0) {
    return c.json({ error: 'password is required' }, 400)
  }

  if (password !== c.env.ADMIN_PASSWORD) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  const cookie = await createSessionCookie(c.env.ADMIN_PASSWORD)
  c.header('Set-Cookie', cookie)
  return c.json({ ok: true })
})

app.get('/api/admin/articles', async (c) => {
  const unauth = await adminAuth(c)
  if (unauth) return unauth

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM articles ORDER BY updated_at DESC',
  ).all<ArticleRow>()

  return c.json(results.map(parseArticleFull))
})

app.put('/api/admin/articles/:id', async (c) => {
  const unauth = await adminAuth(c)
  if (unauth) return unauth

  const id = Number(c.req.param('id'))
  if (!Number.isFinite(id) || id < 1) {
    return c.json({ error: 'Invalid article ID' }, 400)
  }

  let body: Record<string, unknown>
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT * FROM articles WHERE id = ?')
    .bind(id)
    .first<ArticleRow>()

  if (!existing) {
    return c.json({ error: 'Article not found' }, 404)
  }

  const {
    title,
    content,
    meta_description,
    category,
    tags,
    status,
    geo_score,
    faq_schema,
  } = body

  if (!title || typeof title !== 'string') return c.json({ error: 'title is required' }, 400)
  if (!content || typeof content !== 'string') return c.json({ error: 'content is required' }, 400)
  if (!meta_description || typeof meta_description !== 'string')
    return c.json({ error: 'meta_description is required' }, 400)
  if (!validateCategory(category)) {
    return c.json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` }, 400)
  }
  if (!validateTags(tags)) {
    return c.json({ error: 'tags must be an array of strings' }, 400)
  }
  if (status != null && !validateStatus(status)) {
    return c.json({ error: 'status must be draft or published' }, 400)
  }

  const articleStatus = status as string ?? existing.status
  const geoScore = geo_score != null ? Number(geo_score) : existing.geo_score
  const faqJson = faq_schema !== undefined ? parseFaqSchema(faq_schema) : existing.faq_schema
  const tagsJson = JSON.stringify(tags)
  const now = new Date().toISOString()

  await c.env.DB.prepare(
    `UPDATE articles SET title = ?, content = ?, meta_description = ?, category = ?, tags = ?,
     status = ?, geo_score = ?, faq_schema = ?, updated_at = ? WHERE id = ?`,
  )
    .bind(title, content, meta_description, category, tagsJson, articleStatus, geoScore, faqJson, now, id)
    .run()

  const updated = await c.env.DB.prepare('SELECT * FROM articles WHERE id = ?')
    .bind(id)
    .first<ArticleRow>()

  if (!updated) {
    return c.json({ error: 'Article not found' }, 404)
  }

  return c.json(parseArticleFull(updated))
})

app.delete('/api/admin/articles/:id', async (c) => {
  const unauth = await adminAuth(c)
  if (unauth) return unauth

  const id = Number(c.req.param('id'))
  if (!Number.isFinite(id) || id < 1) {
    return c.json({ error: 'Invalid article ID' }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT id FROM articles WHERE id = ?')
    .bind(id)
    .first<{ id: number }>()

  if (!existing) {
    return c.json({ error: 'Article not found' }, 404)
  }

  await c.env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run()

  return c.body(null, 204)
})

// ---- 404 ----
app.all('*', (c) => c.json({ error: 'Not found' }, 404))

export default app
