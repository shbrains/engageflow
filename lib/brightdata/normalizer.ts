import crypto from 'crypto'
import { BrightDataProfilePost, BrightDataSearchPost, NormalizedPost } from './types'

/**
 * Generate a unique hash for a post based on URL and content
 */
export function generatePostHash(url: string, text: string): string {
  const content = `${url}:${text.substring(0, 100)}`
  return crypto.createHash('sha256').update(content).digest('hex')
}

/**
 * Truncate text to a preview length
 */
function truncateText(text: string, maxLength: number = 500): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

/**
 * Normalize a profile post from Bright Data
 */
export function normalizeProfilePost(
  post: BrightDataProfilePost,
  source: 'influencer' | 'keyword' = 'influencer'
): NormalizedPost {
  const text = post.text || ''
  const mediaUrls = post.media?.map(m => m.url) || null

  return {
    source,
    author: post.author || 'Unknown',
    author_profile_url: post.author_profile_url || null,
    url: post.url,
    text_preview: text ? truncateText(text) : null,
    media_urls: mediaUrls && mediaUrls.length > 0 ? mediaUrls : null,
    likes: post.likes ?? null,
    comments: post.comments ?? null,
    shares: post.shares ?? null,
    published_at: post.published_at ? new Date(post.published_at) : null,
    hash: generatePostHash(post.url, text),
  }
}

/**
 * Normalize a search post from Bright Data
 */
export function normalizeSearchPost(
  post: BrightDataSearchPost,
  source: 'keyword' = 'keyword'
): NormalizedPost {
  const text = post.text || ''
  const mediaUrls = post.media || null

  return {
    source,
    author: post.author || 'Unknown',
    author_profile_url: post.author_profile_url || null,
    url: post.url,
    text_preview: text ? truncateText(text) : null,
    media_urls: mediaUrls && mediaUrls.length > 0 ? mediaUrls : null,
    likes: post.engagement?.likes ?? null,
    comments: post.engagement?.comments ?? null,
    shares: post.engagement?.shares ?? null,
    published_at: post.published_at ? new Date(post.published_at) : null,
    hash: generatePostHash(post.url, text),
  }
}

/**
 * Deduplicate posts by hash
 */
export function deduplicatePosts(posts: NormalizedPost[]): NormalizedPost[] {
  const seen = new Set<string>()
  return posts.filter(post => {
    if (seen.has(post.hash)) {
      return false
    }
    seen.add(post.hash)
    return true
  })
}
