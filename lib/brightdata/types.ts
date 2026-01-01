// Bright Data API Types

export interface BrightDataProfilePost {
  url: string
  author: string
  author_profile_url: string
  text: string
  published_at?: string
  likes?: number
  comments?: number
  shares?: number
  media?: Array<{
    type: string
    url: string
  }>
}

export interface BrightDataSearchPost {
  url: string
  author: string
  author_profile_url: string
  text: string
  published_at?: string
  engagement?: {
    likes?: number
    comments?: number
    shares?: number
  }
  media?: string[]
}

export interface BrightDataProfileResponse {
  data: BrightDataProfilePost[]
  status: 'success' | 'error'
  message?: string
}

export interface BrightDataSearchResponse {
  data: BrightDataSearchPost[]
  status: 'success' | 'error'
  message?: string
}

export interface NormalizedPost {
  source: 'influencer' | 'keyword'
  author: string
  author_profile_url: string | null
  url: string
  text_preview: string | null
  media_urls: string[] | null
  likes: number | null
  comments: number | null
  shares: number | null
  published_at: Date | null
  hash: string
}

export interface FetchResult {
  success: boolean
  posts: NormalizedPost[]
  error?: string
  duration_ms: number
}
