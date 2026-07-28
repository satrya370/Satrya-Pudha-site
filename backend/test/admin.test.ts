import { env, SELF } from 'cloudflare:test'
import { beforeEach, describe, expect, it } from 'vitest'

const adminPassword = 'test-password'
const apiKey = 'test-api-key'

function setApiKey(h: Record<string, string> = {}) {
  return { 'Content-Type': 'application/json', 'X-API-Key': apiKey, ...h }
}

async function createArticle(slug: string, status: 'draft' | 'published' = 'draft') {
  return SELF.fetch('https://example.com/api/articles', {
    method: 'POST',
    headers: setApiKey(),
    body: JSON.stringify({
      slug,
      title: `Article ${slug}`,
      content: '<p>Content</p>',
      meta_description: `Description ${slug}`,
      category: 'Classical & Modern Philosophy',
      tags: ['philosophy'],
      status,
    }),
  })
}

async function login(password: string) {
  return SELF.fetch('https://example.com/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
}

function sessionCookie(response: Response): string | null {
  const setCookie = response.headers.get('Set-Cookie')
  if (!setCookie) return null
  const match = setCookie.match(/admin_session=([^;]+)/)
  return match ? match[1] : null
}

function authHeaders(cookie: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Cookie: `admin_session=${cookie}`,
  }
}

describe('admin auth', () => {
  it('logs in with correct password', async () => {
    const response = await login(adminPassword)
    expect(response.status).toBe(200)
    expect(response.headers.get('Set-Cookie')).toContain('admin_session=')
    expect(response.headers.get('Set-Cookie')).toContain('HttpOnly')
    expect(response.headers.get('Set-Cookie')).toContain('Secure')
    expect(response.headers.get('Set-Cookie')).toContain('SameSite=Strict')
  })

  it('rejects wrong password', async () => {
    const response = await login('wrong-password')
    expect(response.status).toBe(401)
    expect(response.headers.get('Set-Cookie')).toBeNull()
  })

  it('rejects empty password', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(response.status).toBe(400)
  })

  it('rejects missing body', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    expect(response.status).toBe(400)
  })
})

describe('admin article CRUD', () => {
  let cookie = ''

  beforeEach(async () => {
    await env.DB.prepare('DELETE FROM articles').run()
    const res = await login(adminPassword)
    cookie = sessionCookie(res) ?? ''
  })

  it('rejects GET admin articles without session', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/articles')
    expect(response.status).toBe(401)
  })

  it('lists all articles including drafts', async () => {
    await createArticle('draft-one')
    await createArticle('published-one', 'published')

    const response = await SELF.fetch('https://example.com/api/admin/articles', {
      headers: authHeaders(cookie),
    })
    expect(response.status).toBe(200)

    const articles = (await response.json()) as Array<{ slug: string; status: string }>
    const slugs = articles.map((a) => a.slug)
    expect(slugs).toContain('draft-one')
    expect(slugs).toContain('published-one')

    const pubResponse = await SELF.fetch('https://example.com/api/articles')
    const pubArticles = (await pubResponse.json()) as Array<{ slug: string }>
    expect(pubArticles.map((a) => a.slug)).toEqual(['published-one'])
  })

  it('rejects PUT without session', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/articles/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(response.status).toBe(401)
  })

  it('returns 404 for PUT on non-existent article', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/articles/999', {
      method: 'PUT',
      headers: authHeaders(cookie),
      body: JSON.stringify({
        title: 'Updated',
        content: '<p>updated</p>',
        meta_description: 'Updated desc',
        category: 'Philosophy of Science',
        tags: ['philosophy'],
      }),
    })
    expect(response.status).toBe(404)
  })

  it('updates article fields', async () => {
    const created = await createArticle('to-update')
    const article = (await created.json()) as { id: number; slug: string; tags: string[] }
    expect(article.slug).toBe('to-update')

    const putResponse = await SELF.fetch(
      `https://example.com/api/admin/articles/${article.id}`,
      {
        method: 'PUT',
        headers: authHeaders(cookie),
        body: JSON.stringify({
          title: 'Updated title',
          content: '<p>New content</p>',
          meta_description: 'New desc',
          category: 'Psychological Opinion & Perspective',
          tags: ['psychology', 'opinion'],
          status: 'published',
          geo_score: 95,
          faq_schema: [{ question: 'Q', answer: 'A' }],
        }),
      },
    )
    expect(putResponse.status).toBe(200)
    const updated = (await putResponse.json()) as {
      slug: string
      title: string
      status: string
      tags: string[]
      geo_score: number
      faq_schema: Array<{ question: string }>
    }
    expect(updated.slug).toBe('to-update')
    expect(updated.title).toBe('Updated title')
    expect(updated.status).toBe('published')
    expect(updated.tags).toEqual(['psychology', 'opinion'])
    expect(updated.geo_score).toBe(95)
    expect(updated.faq_schema).toEqual([{ question: 'Q', answer: 'A' }])
  })

  it('rejects PUT with invalid category', async () => {
    const created = await createArticle('bad-category')
    const article = (await created.json()) as { id: number }

    const response = await SELF.fetch(
      `https://example.com/api/admin/articles/${article.id}`,
      {
        method: 'PUT',
        headers: authHeaders(cookie),
        body: JSON.stringify({
          title: 'X',
          content: '<p>x</p>',
          meta_description: 'X',
          category: 'Invalid',
          tags: ['x'],
        }),
      },
    )
    expect(response.status).toBe(400)
  })

  it('rejects DELETE without session', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/articles/1', {
      method: 'DELETE',
    })
    expect(response.status).toBe(401)
  })

  it('returns 404 for DELETE on non-existent article', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/articles/999', {
      method: 'DELETE',
      headers: authHeaders(cookie),
    })
    expect(response.status).toBe(404)
  })

  it('deletes an article', async () => {
    const created = await createArticle('to-delete')
    const article = (await created.json()) as { id: number }

    const delResponse = await SELF.fetch(
      `https://example.com/api/admin/articles/${article.id}`,
      { method: 'DELETE', headers: authHeaders(cookie) },
    )
    expect(delResponse.status).toBe(204)

    const getResponse = await SELF.fetch('https://example.com/api/admin/articles', {
      headers: authHeaders(cookie),
    })
    const articles = (await getResponse.json()) as Array<{ id: number }>
    expect(articles.find((a) => a.id === article.id)).toBeUndefined()
  })

  it('rejects invalid cookie', async () => {
    const response = await SELF.fetch('https://example.com/api/admin/articles', {
      headers: { Cookie: 'admin_session=bad.token' },
    })
    expect(response.status).toBe(401)
  })

  it('rejects tampered cookie', async () => {
    const [payload, sig] = cookie.split('.')
    const tampered = `${payload}.${'a'.repeat(sig?.length ?? 8)}`

    const response = await SELF.fetch('https://example.com/api/admin/articles', {
      headers: { Cookie: `admin_session=${tampered}` },
    })
    expect(response.status).toBe(401)
  })
})
