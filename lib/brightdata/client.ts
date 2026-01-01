import {
  BrightDataProfileResponse,
  BrightDataSearchResponse,
  FetchResult,
  NormalizedPost,
} from './types'
import { normalizeProfilePost, normalizeSearchPost, deduplicatePosts } from './normalizer'

/**
 * Fetch posts from an influencer's profile
 */
export async function fetchInfluencerPosts(profileUrl: string): Promise<FetchResult> {
  const startTime = Date.now()

  try {
    const apiKey = process.env.BRIGHT_DATA_API_KEY
    const scraperUrl = process.env.BRIGHT_DATA_PROFILE_SCRAPER_URL

    if (!apiKey || !scraperUrl) {
      throw new Error('Bright Data credentials not configured')
    }

    const response = await fetch(scraperUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        profile_url: profileUrl,
        max_posts: 50, // Configurable
      }),
    })

    if (!response.ok) {
      throw new Error(`Bright Data API error: ${response.status} ${response.statusText}`)
    }

    const data: BrightDataProfileResponse = await response.json()

    if (data.status === 'error') {
      throw new Error(data.message || 'Unknown error from Bright Data')
    }

    const normalizedPosts = data.data.map(post => normalizeProfilePost(post, 'influencer'))
    const deduped = deduplicatePosts(normalizedPosts)

    return {
      success: true,
      posts: deduped,
      duration_ms: Date.now() - startTime,
    }
  } catch (error) {
    return {
      success: false,
      posts: [],
      error: error instanceof Error ? error.message : 'Unknown error',
      duration_ms: Date.now() - startTime,
    }
  }
}

/**
 * Fetch posts matching a keyword
 */
export async function fetchKeywordPosts(keyword: string): Promise<FetchResult> {
  const startTime = Date.now()

  try {
    const apiKey = process.env.BRIGHT_DATA_API_KEY
    const scraperUrl = process.env.BRIGHT_DATA_SEARCH_SCRAPER_URL

    if (!apiKey || !scraperUrl) {
      throw new Error('Bright Data credentials not configured')
    }

    const response = await fetch(scraperUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        keyword,
        max_results: 50, // Configurable
        time_range: '7d', // Last 7 days
      }),
    })

    if (!response.ok) {
      throw new Error(`Bright Data API error: ${response.status} ${response.statusText}`)
    }

    const data: BrightDataSearchResponse = await response.json()

    if (data.status === 'error') {
      throw new Error(data.message || 'Unknown error from Bright Data')
    }

    const normalizedPosts = data.data.map(post => normalizeSearchPost(post, 'keyword'))
    const deduped = deduplicatePosts(normalizedPosts)

    return {
      success: true,
      posts: deduped,
      duration_ms: Date.now() - startTime,
    }
  } catch (error) {
    return {
      success: false,
      posts: [],
      error: error instanceof Error ? error.message : 'Unknown error',
      duration_ms: Date.now() - startTime,
    }
  }
}
