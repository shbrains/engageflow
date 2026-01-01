import { createServerClient } from '@/lib/supabase/server'

export default async function AdminPage() {
  const supabase = await createServerClient()

  // Get counts
  const [
    { count: postsCount },
    { count: influencersCount },
    { count: keywordsCount },
    { data: recentLogs },
  ] = await Promise.all([
    supabase.from('posts').select('*', { count: 'exact', head: true }),
    supabase.from('influencers').select('*', { count: 'exact', head: true }),
    supabase.from('keywords').select('*', { count: 'exact', head: true }),
    (supabase
      .from('fetch_logs') as any)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        Dashboard Overview
      </h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Total Posts
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-gray-100">
                  {postsCount || 0}
                </dd>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Active Influencers
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-gray-100">
                  {influencersCount || 0}
                </dd>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Active Keywords
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-gray-100">
                  {keywordsCount || 0}
                </dd>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Logs */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">
            Recent Fetch Activity
          </h3>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700">
          {recentLogs && recentLogs.length > 0 ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentLogs.map((log: any) => (
                <li key={log.id} className="px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {log.target_name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {log.fetch_type} •{' '}
                        {new Date(log.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="ml-4 flex items-center gap-4">
                      {log.posts_found !== null && (
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {log.posts_found} posts
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          log.status === 'success'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                  </div>
                  {log.error_message && (
                    <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                      {log.error_message}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No fetch activity yet
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
