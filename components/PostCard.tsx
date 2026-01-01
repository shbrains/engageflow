'use client'

import { useState } from 'react'
import { Database } from '@/lib/supabase/database.types'

type Post = Database['public']['Tables']['posts']['Row']
type Claim = Database['public']['Tables']['claims']['Row'] & {
  profiles?: {
    display_name: string | null
  }
}

interface PostCardProps {
  post: Post & {
    claims?: Claim[]
  }
  onClaim?: (postId: string) => Promise<void>
  currentUserId?: string | null
}

export default function PostCard({ post, onClaim, currentUserId }: PostCardProps) {
  const [claiming, setClaiming] = useState(false)
  const publishedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null

  const userClaim = post.claims?.find(c => c.user_id === currentUserId)
  const otherClaims = post.claims?.filter(c => c.user_id !== currentUserId) || []

  const handleClaim = async () => {
    if (!onClaim) return
    setClaiming(true)
    try {
      await onClaim(post.id)
    } finally {
      setClaiming(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {post.author}
            </h3>
            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100">
              {post.source}
            </span>
          </div>
          {publishedDate && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {publishedDate}
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      {post.text_preview && (
        <p className="text-gray-700 dark:text-gray-300 mb-4 whitespace-pre-wrap">
          {post.text_preview}
        </p>
      )}

      {/* Engagement Metrics */}
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
        {post.likes !== null && (
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
            </svg>
            {post.likes.toLocaleString()}
          </span>
        )}
        {post.comments !== null && (
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
            </svg>
            {post.comments.toLocaleString()}
          </span>
        )}
        {post.shares !== null && (
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
            </svg>
            {post.shares.toLocaleString()}
          </span>
        )}
      </div>

      {/* Claims Info */}
      {otherClaims.length > 0 && (
        <div className="mb-3 text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">Claimed by:</span>{' '}
          {otherClaims.map((claim, i) => (
            <span key={claim.id}>
              {claim.profiles?.display_name || 'Unknown'}
              {i < otherClaims.length - 1 ? ', ' : ''}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium"
        >
          View on LinkedIn →
        </a>

        {onClaim && currentUserId && !userClaim && (
          <button
            onClick={handleClaim}
            disabled={claiming}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors"
          >
            {claiming ? 'Claiming...' : 'Claim'}
          </button>
        )}

        {userClaim && (
          <span className="px-4 py-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 rounded-md text-sm font-medium">
            ✓ Claimed by you
          </span>
        )}
      </div>
    </div>
  )
}
