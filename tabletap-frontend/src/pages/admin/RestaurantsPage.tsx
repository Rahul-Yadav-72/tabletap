import { useCallback, useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { adminApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import Alert from '../../components/Alert'
import FormField from '../../components/FormField'
import type { Restaurant } from '../../types/restaurant'

const emptyForm = {
  restaurantName: '',
  gstin: '',
  ownerName: '',
  ownerEmail: '',
  ownerPassword: '',
}

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      setRestaurants(await adminApi.listRestaurants())
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load restaurants'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const setField = (key: keyof typeof emptyForm) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    try {
      const created = await adminApi.createRestaurant({
        ...form,
        gstin: form.gstin.trim().toUpperCase(),
      })
      setNotice(`"${created.name}" created. The owner can now sign in with ${form.ownerEmail}.`)
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create the restaurant'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Restaurants</h1>
        <p className="text-slate-500">Onboard a restaurant together with its owner account.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-semibold text-slate-800">Add a restaurant</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField id="restaurantName" label="Restaurant name" required value={form.restaurantName} onChange={setField('restaurantName')} />
          <FormField id="gstin" label="GSTIN (optional)" maxLength={15} value={form.gstin} onChange={setField('gstin')} placeholder="27ABCDE1234F1Z5" />
          <FormField id="ownerName" label="Owner name" required value={form.ownerName} onChange={setField('ownerName')} />
          <FormField id="ownerEmail" type="email" label="Owner email" required value={form.ownerEmail} onChange={setField('ownerEmail')} />
          <FormField id="ownerPassword" type="password" label="Owner password (min 8 characters)" required minLength={8} maxLength={72} value={form.ownerPassword} onChange={setField('ownerPassword')} />
          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {saving ? 'Creating...' : 'Create restaurant'}
            </button>
          </div>
        </form>
        <div className="mt-4 space-y-2">
          {error && <Alert kind="error">{error}</Alert>}
          {notice && <Alert kind="success">{notice}</Alert>}
        </div>
      </section>

      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">GSTIN</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>
            )}
            {!loading && restaurants.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No restaurants yet</td></tr>
            )}
            {restaurants.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">{r.name}</td>
                <td className="px-4 py-3 text-slate-500">{r.slug}</td>
                <td className="px-4 py-3 text-slate-500">{r.gstin ?? '-'}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.active ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                    {r.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}