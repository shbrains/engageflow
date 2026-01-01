import { createServiceClient } from '../supabase/service'
import { fetchInfluencerPosts, fetchKeywordPosts } from '../brightdata/client'
import { NormalizedPost } from '../brightdata/types'

interface IngestionResult {
  success: boolean
  postsInserted: number
  error?: string
  duration_ms: number
}

/**
 * Upsert posts into the database
 * Uses hash to deduplicate - only inserts posts we haven't seen before
 */
async function upsertPosts(posts: NormalizedPost[]): Promise<number> {
  const supabase = createServiceClient()

  if (posts.length === 0) {
    return 0
  }

  // Get existing hashes to avoid duplicates
  const hashes = posts.map(p => p.hash)
  const { data: existingPosts } = await (supabase
    .from('posts') as any)
    .select('hash')
    .in('hash', hashes)

  const existingHashes = new Set(existingPosts?.map((p: any) => p.hash) || [])
  const newPosts = posts.filter(p => !existingHashes.has(p.hash))

  if (newPosts.length === 0) {
    return 0
  }

  // Insert new posts
  const { error } = await (supabase.from('posts') as any).insert(
    newPosts.map(post => ({
      source: post.source,
      author: post.author,
      author_profile_url: post.author_profile_url,
      url: post.url,
      text_preview: post.text_preview,
      media_urls: post.media_urls ? JSON.parse(JSON.stringify(post.media_urls)) : null,
      likes: post.likes,
      comments: post.comments,
      shares: post.shares,
      published_at: post.published_at?.toISOString() || null,
      hash: post.hash,
    }))
  )

  if (error) {
    throw new Error(`Failed to insert posts: ${error.message}`)
  }

  return newPosts.length
}

/**
 * Log fetch operation to database
 */
async function logFetchOperation(
  fetchType: 'influencer' | 'keyword',
  targetId: string | null,
  targetName: string,
  status: 'success' | 'error',
  postsFound: number | null,
  errorMessage: string | null,
  durationMs: number
): Promise<void> {
  const supabase = createServiceClient()

  await (supabase.from('fetch_logs') as any).insert({
    fetch_type: fetchType,
    target_id: targetId,
    target_name: targetName,
    status,
    posts_found: postsFound,
    error_message: errorMessage,
    duration_ms: durationMs,
  })
}

/**
 * Ingest posts from a single influencer
 */
export async function ingestInfluencer(
  influencerId: string,
  profileUrl: string,
  displayName: string
): Promise<IngestionResult> {
  const startTime = Date.now()

  try {
    const fetchResult = await fetchInfluencerPosts(profileUrl)

    if (!fetchResult.success) {
      await logFetchOperation(
        'influencer',
        influencerId,
        displayName,
        'error',
        null,
        fetchResult.error || null,
        fetchResult.duration_ms
      )

      return {
        success: false,
        postsInserted: 0,
        error: fetchResult.error,
        duration_ms: Date.now() - startTime,
      }
    }

    const postsInserted = await upsertPosts(fetchResult.posts)

    await logFetchOperation(
      'influencer',
      influencerId,
      displayName,
      'success',
      postsInserted,
      null,
      fetchResult.duration_ms
    )

    return {
      success: true,
      postsInserted,
      duration_ms: Date.now() - startTime,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    await logFetchOperation(
      'influencer',
      influencerId,
      displayName,
      'error',
      null,
      errorMessage,
      Date.now() - startTime
    )

    return {
      success: false,
      postsInserted: 0,
      error: errorMessage,
      duration_ms: Date.now() - startTime,
    }
  }
}

/**
 * Ingest posts for a single keyword
 */
export async function ingestKeyword(
  keywordId: string,
  term: string
): Promise<IngestionResult> {
  const startTime = Date.now()

  try {
    const fetchResult = await fetchKeywordPosts(term)

    if (!fetchResult.success) {
      await logFetchOperation(
        'keyword',
        keywordId,
        term,
        'error',
        null,
        fetchResult.error || null,
        fetchResult.duration_ms
      )

      return {
        success: false,
        postsInserted: 0,
        error: fetchResult.error,
        duration_ms: Date.now() - startTime,
      }
    }

    const postsInserted = await upsertPosts(fetchResult.posts)

    await logFetchOperation(
      'keyword',
      keywordId,
      term,
      'success',
      postsInserted,
      null,
      fetchResult.duration_ms
    )

    return {
      success: true,
      postsInserted,
      duration_ms: Date.now() - startTime,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    await logFetchOperation(
      'keyword',
      keywordId,
      term,
      'error',
      null,
      errorMessage,
      Date.now() - startTime
    )

    return {
      success: false,
      postsInserted: 0,
      error: errorMessage,
      duration_ms: Date.now() - startTime,
    }
  }
}

/**
 * Ingest all active influencers
 */
export async function ingestAllInfluencers(): Promise<{
  total: number
  successful: number
  failed: number
  totalPostsInserted: number
}> {
  const supabase = createServiceClient()

  const { data: influencers } = await (supabase
    .from('influencers') as any)
    .select('id, profile_url, display_name')
    .eq('active', true)

  if (!influencers || influencers.length === 0) {
    return { total: 0, successful: 0, failed: 0, totalPostsInserted: 0 }
  }

  let successful = 0
  let failed = 0
  let totalPostsInserted = 0

  for (const influencer of influencers) {
    const result = await ingestInfluencer(
      influencer.id,
      influencer.profile_url,
      influencer.display_name
    )

    if (result.success) {
      successful++
      totalPostsInserted += result.postsInserted
    } else {
      failed++
    }
  }

  return {
    total: influencers.length,
    successful,
    failed,
    totalPostsInserted,
  }
}

/**
 * Ingest all active keywords
 */
export async function ingestAllKeywords(): Promise<{
  total: number
  successful: number
  failed: number
  totalPostsInserted: number
}> {
  const supabase = createServiceClient()

  const { data: keywords } = await (supabase
    .from('keywords') as any)
    .select('id, term')
    .eq('active', true)

  if (!keywords || keywords.length === 0) {
    return { total: 0, successful: 0, failed: 0, totalPostsInserted: 0 }
  }

  let successful = 0
  let failed = 0
  let totalPostsInserted = 0

  for (const keyword of keywords) {
    const result = await ingestKeyword(keyword.id, keyword.term)

    if (result.success) {
      successful++
      totalPostsInserted += result.postsInserted
    } else {
      failed++
    }
  }

  return {
    total: keywords.length,
    successful,
    failed,
    totalPostsInserted,
  }
}
