import { NextRequest, NextResponse } from 'next/server'
import { ingestAllInfluencers, ingestAllKeywords } from '@/lib/services/ingestion'

export const maxDuration = 300 // 5 minutes for Vercel Pro
export const dynamic = 'force-dynamic'

/**
 * POST /api/ingest
 *
 * Triggers data ingestion from Bright Data
 * Protected by CRON_SECRET for scheduled runs
 */
export async function POST(request: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const startTime = Date.now()

    // Run both influencer and keyword ingestion
    const [influencerResults, keywordResults] = await Promise.all([
      ingestAllInfluencers(),
      ingestAllKeywords(),
    ])

    const totalDuration = Date.now() - startTime

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      duration_ms: totalDuration,
      results: {
        influencers: influencerResults,
        keywords: keywordResults,
        totalPosts: influencerResults.totalPostsInserted + keywordResults.totalPostsInserted,
      },
    })
  } catch (error) {
    console.error('Ingestion error:', error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/ingest
 *
 * Health check for the ingestion endpoint
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    endpoint: '/api/ingest',
    method: 'POST',
    auth: 'Bearer token required',
  })
}
