'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/lib/supabase/database.types'

type Keyword = Database['public']['Tables']['keywords']['Row']

export default function KeywordsPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [term, setTerm] = useState('')

  const supabase = createClient()

  useEffect(() => {
    fetchKeywords()
  }, [])

  async function fetchKeywords() {
    const { data } = await supabase
      .from('keywords')
      .select('*')
      .order('created_at', { ascending: false })

    setKeywords(data || [])
    setLoading(false)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setAdding(true)

    try {
      const { error } = await (supabase.from('keywords') as any).insert([{
        term,
        active: true,
      }])

      if (error) throw error

      setTerm('')
      await fetchKeywords()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add keyword')
    } finally {
      setAdding(false)
    }
  }

  async function toggleActive(id: string, currentActive: boolean) {
    const { error } = await (supabase
      .from('keywords') as any)
      .update({ active: !currentActive })
      .eq('id', id)

    if (!error) {
      await fetchKeywords()
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this keyword?')) return

    const { error } = await supabase.from('keywords').delete().eq('id', id)

    if (!error) {
      await fetchKeywords()
    }
  }

  async function testFetch(id: string) {
    if (!confirm('Run a test fetch for this keyword?')) return

    try {
      const response = await fetch('/api/ingest/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'keyword', id }),
      })

      const result = await response.json()

      if (result.success) {
        alert(
          `Success! Fetched ${result.postsInserted} new posts in ${result.duration_ms}ms`
        )
      } else {
        alert(`Failed: ${result.error}`)
      }
    } catch (err) {
      alert('Failed to run test fetch')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Manage Keywords
        </h2>
      </div>

      {/* Add Form */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          Add New Keyword
        </h3>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label
              htmlFor="term"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Keyword or Topic
            </label>
            <input
              type="text"
              id="term"
              required
              value={term}
              onChange={e => setTerm(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 sm:text-sm px-3 py-2"
              placeholder="e.g., artificial intelligence, startup growth"
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            {adding ? 'Adding...' : 'Add Keyword'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">
            Current Keywords ({keywords.length})
          </h3>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700">
          {loading ? (
            <div className="px-4 py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">Loading...</p>
            </div>
          ) : keywords.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No keywords yet. Add one above to get started.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {keywords.map(keyword => (
                <li key={keyword.id} className="px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {keyword.term}
                        </p>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            keyword.active
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {keyword.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4 flex items-center gap-2">
                      <button
                        onClick={() => testFetch(keyword.id)}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Test Fetch
                      </button>
                      <button
                        onClick={() => toggleActive(keyword.id, keyword.active)}
                        className="text-sm text-gray-600 dark:text-gray-400 hover:underline"
                      >
                        {keyword.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(keyword.id)}
                        className="text-sm text-red-600 dark:text-red-400 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
