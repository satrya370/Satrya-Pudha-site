import { env, SELF } from 'cloudflare:test'
import { beforeEach, describe, expect, it } from 'vitest'

const apiKey = 'test-api-key'
const category = 'Classical & Modern Philosophy'

function createArticle(slug: string, status?: 'draft' | 'published') {
  return SELF.fetch('https://example.com/api/articles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      slug,
      title: `Article ${slug}`,
      content: '<p>Content</p>',
      meta_description: `Description ${slug}`,
      category,
      tags: ['philosophy'],
      status,
    }),
  })
}

describe('article API', () => {
  beforeEach(async () => {
    await env.DB.prepare('DELETE FROM articles').run()
  })

  it('reports healthy', async () => {
    const response = await SELF.fetch('https://example.com/api/health')

    expect(response.status).toBe(200)
    expect(await response.text()).toBe('ok')
  })

  it('requires the correct API key', async () => {
    const body = JSON.stringify({})
    const missing = await SELF.fetch('https://example.com/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    const incorrect = await SELF.fetch('https://example.com/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': 'wrong' },
      body,
    })

    expect(missing.status).toBe(401)
    expect(incorrect.status).toBe(401)
  })

  it('creates draft and published articles', async () => {
    const draft = await createArticle('create-draft')
    const published = await createArticle('create-published', 'published')

    expect(draft.status).toBe(201)
    expect((await draft.json()).status).toBe('draft')
    expect(published.status).toBe(201)
    expect((await published.json()).status).toBe('published')
  })

  it('rejects duplicate slugs', async () => {
    await createArticle('duplicate')
    const duplicate = await createArticle('duplicate')

    expect(duplicate.status).toBe(409)
  })

  it('rejects invalid categories', async () => {
    const response = await SELF.fetch('https://example.com/api/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify({
        slug: 'invalid-category',
        title: 'Invalid category',
        content: '<p>Content</p>',
        meta_description: 'Description',
        category: 'Invalid',
        tags: ['philosophy'],
      }),
    })

    expect(response.status).toBe(400)
  })

  it('lists only published articles', async () => {
    await createArticle('list-draft')
    await createArticle('list-published', 'published')

    const response = await SELF.fetch('https://example.com/api/articles')
    const articles = await response.json<Array<{ slug: string }>>()

    expect(response.status).toBe(200)
    expect(articles.map(({ slug }) => slug)).toEqual(['list-published'])
  })

  it('returns published articles by slug', async () => {
    await createArticle('detail-published', 'published')

    const response = await SELF.fetch(
      'https://example.com/api/articles/detail-published'
    )
    const article = await response.json<{ slug: string; status: string }>()

    expect(response.status).toBe(200)
    expect(article).toMatchObject({
      slug: 'detail-published',
      status: 'published',
    })
  })

  it('hides draft and missing slugs', async () => {
    await createArticle('detail-draft')

    const draft = await SELF.fetch(
      'https://example.com/api/articles/detail-draft'
    )
    const missing = await SELF.fetch(
      'https://example.com/api/articles/missing'
    )

    expect(draft.status).toBe(404)
    expect(missing.status).toBe(404)
  })
})
