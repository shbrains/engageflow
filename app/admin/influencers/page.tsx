'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/lib/supabase/database.types'

type Influencer = Database['public']['Tables']['influencers']['Row']

export default function InfluencersPage() {
  const [influencers, setInfluencers] = useState<Influencer[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [profileUrl, setProfileUrl] = useState('')
  const [displayName, setDisplayName] = useState('')

  const supabase = createClient()

  useEffect(() => {
    fetchInfluencers()
  }, [])

  async function fetchInfluencers() {
    const { data } = await supabase
      .from('influencers')
      .select('*')
      .order('created_at', { ascending: false })

    setInfluencers(data || [])
    setLoading(false)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setAdding(true)

    try {
      const { error } = await (supabase.from('influencers') as any).insert([{
        profile_url: profileUrl,
        display_name: displayName,
        active: true,
      }])

      if (error) throw error

      setProfileUrl('')
      setDisplayName('')
      await fetchInfluencers()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add influencer')
    } finally {
      setAdding(false)
    }
  }

  async function toggleActive(id: string, currentActive: boolean) {
    const { error } = await (supabase
      .from('influencers') as any)
      .update({ active: !currentActive })
      .eq('id', id)

    if (!error) {
      await fetchInfluencers()
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this influencer?')) return

    const { error } = await supabase.from('influencers').delete().eq('id', id)

    if (!error) {
      await fetchInfluencers()
    }
  }

  async function testFetch(id: string) {
    if (!confirm('Run a test fetch for this influencer?')) return

    try {
      const response = await fetch('/api/ingest/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'influencer', id }),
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
          Manage Influencers
        </h2>
      </div>

      {/* Add Form */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          Add New Influencer
        </h3>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label
              htmlFor="displayName"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Display Name
            </label>
            <input
              type="text"
              id="displayName"
              required
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 sm:text-sm px-3 py-2"
              placeholder="e.g., Satya Nadella"
            />
          </div>
          <div>
            <label
              htmlFor="profileUrl"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              LinkedIn Profile URL
            </label>
            <input
              type="url"
              id="profileUrl"
              required
              value={profileUrl}
              onChange={e => setProfileUrl(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 sm:text-sm px-3 py-2"
              placeholder="https://www.linkedin.com/in/username/"
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            {adding ? 'Adding...' : 'Add Influencer'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">
            Current Influencers ({influencers.length})
          </h3>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700">
          {loading ? (
            <div className="px-4 py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">Loading...</p>
            </div>
          ) : influencers.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No influencers yet. Add one above to get started.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {influencers.map(influencer => (
                <li key={influencer.id} className="px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {influencer.display_name}
                        </p>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            influencer.active
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {influencer.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {influencer.profile_url}
                      </p>
                    </div>
                    <div className="ml-4 flex items-center gap-2">
                      <button
                        onClick={() => testFetch(influencer.id)}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Test Fetch
                      </button>
                      <button
                        onClick={() => toggleActive(influencer.id, influencer.active)}
                        className="text-sm text-gray-600 dark:text-gray-400 hover:underline"
                      >
                        {influencer.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(influencer.id)}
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
