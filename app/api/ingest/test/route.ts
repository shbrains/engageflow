import { NextRequest, NextResponse } from 'next/server'
import { ingestInfluencer, ingestKeyword } from '@/lib/services/ingestion'
import { createServerClient } from '@/lib/supabase/server'
import { checkRateLimit, RateLimitPresets } from '@/lib/rate-limit'
import { testIngestSchema, validateData } from '@/lib/validation/schemas'

export const maxDuration = 60
export const dynamic = 'force-dynamic'

/**
 * POST /api/ingest/test
 *
 * Test ingestion for a single influencer or keyword
 * Admin only - for debugging and testing
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()

    // Check auth
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting per user
    const rateLimitResult = checkRateLimit(
      `ingest-test:${user.id}`,
      RateLimitPresets.ingestion
    )

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          resetAt: rateLimitResult.resetAt.toISOString(),
        },
        { status: 429 }
      )
    }

    // Check if user is admin
    const { data: profile } = await (supabase
      .from('profiles') as any)
      .select('role')
      .eq('user_id', user.id)
      .single()

    if ((profile as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()

    // Validate input
    const validation = validateData(testIngestSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validation.errors?.errors.map(e => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        },
        { status: 400 }
      )
    }

    const { type, id } = validation.data!

    if (type === 'influencer') {
      const { data: influencer } = await (supabase
        .from('influencers') as any)
        .select('id, profile_url, display_name')
        .eq('id', id)
        .single()

      if (!influencer) {
        return NextResponse.json(
          { error: 'Influencer not found' },
          { status: 404 }
        )
      }

      const result = await ingestInfluencer(
        influencer.id,
        influencer.profile_url,
        influencer.display_name
      )

      return NextResponse.json({
        success: result.success,
        type: 'influencer',
        target: influencer.display_name,
        postsInserted: result.postsInserted,
        duration_ms: result.duration_ms,
        error: result.error,
      })
    } else if (type === 'keyword') {
      const { data: keyword } = await (supabase
        .from('keywords') as any)
        .select('id, term')
        .eq('id', id)
        .single()

      if (!keyword) {
        return NextResponse.json(
          { error: 'Keyword not found' },
          { status: 404 }
        )
      }

      const result = await ingestKeyword(keyword.id, keyword.term)

      return NextResponse.json({
        success: result.success,
        type: 'keyword',
        target: keyword.term,
        postsInserted: result.postsInserted,
        duration_ms: result.duration_ms,
        error: result.error,
      })
    } else {
      return NextResponse.json(
        { error: 'Invalid type. Must be "influencer" or "keyword"' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Test ingestion error:', error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
