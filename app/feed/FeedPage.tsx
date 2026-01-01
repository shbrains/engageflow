'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import PostCard from '@/components/PostCard'
import FeedFilters from '@/components/FeedFilters'
import { Database } from '@/lib/supabase/database.types'

type Post = Database['public']['Tables']['posts']['Row']
type Claim = Database['public']['Tables']['claims']['Row'] & {
  profiles?: {
    display_name: string | null
  }
}

type PostWithClaims = Post & {
  claims?: Claim[]
}

export default function FeedPage() {
  const [posts, setPosts] = useState<PostWithClaims[]>([])
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<'all' | 'influencer' | 'keyword'>('all')
  const [sortBy, setSortBy] = useState<'recent' | 'engagement'>('recent')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    async function getCurrentUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setCurrentUserId(user?.id || null)
    }
    getCurrentUser()
  }, [])

  useEffect(() => {
    async function fetchPosts() {
      setLoading(true)

      let query = supabase.from('posts').select(`
        *,
        claims (
          id,
          user_id,
          status,
          noted_at,
          profiles (
            display_name
          )
        )
      `)

      if (source !== 'all') {
        query = query.eq('source', source)
      }

      if (sortBy === 'recent') {
        query = query.order('published_at', { ascending: false, nullsFirst: false })
      } else {
        query = query.order('likes', { ascending: false, nullsFirst: false })
      }

      query = query.limit(50)

      const { data, error } = await query

      if (error) {
        console.error('Error fetching posts:', error)
      } else {
        setPosts(data as PostWithClaims[] || [])
      }

      setLoading(false)
    }

    fetchPosts()
  }, [source, sortBy])

  async function handleClaim(postId: string) {
    if (!currentUserId) return

    const { error } = await (supabase.from('claims') as any).insert([{
      post_id: postId,
      user_id: currentUserId,
      status: 'claimed',
    }])

    if (error) {
      console.error('Error claiming post:', error)
      alert('Failed to claim post')
      return
    }

    // Refresh posts to show new claim
    const { data: updatedPost } = await supabase
      .from('posts')
      .select(`
        *,
        claims (
          id,
          user_id,
          status,
          noted_at,
          profiles (
            display_name
          )
        )
      `)
      .eq('id', postId)
      .single()

    if (updatedPost) {
      setPosts(posts.map(p => (p.id === postId ? updatedPost as PostWithClaims : p)))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                EngageFlow
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Discover and engage with high-value LinkedIn content
              </p>
            </div>
            <nav className="flex gap-4">
              <a
                href="/admin"
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                Admin
              </a>
              <button
                onClick={async () => {
                  await supabase.auth.signOut()
                  window.location.href = '/login'
                }}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                Logout
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <FeedFilters
          source={source}
          setSource={setSource}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No posts found. Add influencers and keywords in the admin panel to start
              collecting content.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onClaim={handleClaim}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
