import Link from 'next/link'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Admin Panel
            </h1>
            <Link
              href="/"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              ← Back to Feed
            </Link>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <Link
              href="/admin"
              className="border-b-2 border-transparent hover:border-blue-500 py-4 px-1 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Overview
            </Link>
            <Link
              href="/admin/influencers"
              className="border-b-2 border-transparent hover:border-blue-500 py-4 px-1 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Influencers
            </Link>
            <Link
              href="/admin/keywords"
              className="border-b-2 border-transparent hover:border-blue-500 py-4 px-1 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Keywords
            </Link>
            <Link
              href="/admin/logs"
              className="border-b-2 border-transparent hover:border-blue-500 py-4 px-1 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Fetch Logs
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}
