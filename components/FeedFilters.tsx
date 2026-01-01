'use client'

interface FeedFiltersProps {
  source: 'all' | 'influencer' | 'keyword'
  setSource: (source: 'all' | 'influencer' | 'keyword') => void
  sortBy: 'recent' | 'engagement'
  setSortBy: (sortBy: 'recent' | 'engagement') => void
}

export default function FeedFilters({
  source,
  setSource,
  sortBy,
  setSortBy,
}: FeedFiltersProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Source Filter */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Source
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setSource('all')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                source === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSource('influencer')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                source === 'influencer'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Influencers
            </button>
            <button
              onClick={() => setSource('keyword')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                source === 'keyword'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Keywords
            </button>
          </div>
        </div>

        {/* Sort Filter */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Sort by
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('recent')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sortBy === 'recent'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Most Recent
            </button>
            <button
              onClick={() => setSortBy('engagement')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sortBy === 'engagement'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Most Engagement
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
