import { useCallback, useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { ownerApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import Alert from '../../components/Alert'
import FormField from '../../components/FormField'
import type { Branch } from '../../types/restaurant'

const emptyForm = { name: '', address: '', phone: '' }

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      setBranches(await ownerApi.listBranches())
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load branches'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const setField =
    (key: keyof typeof emptyForm) => (e: ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    try {
      const created = await ownerApi.createBranch(form)
      setNotice(`Branch "${created.name}" created`)
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create the branch'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Branches
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage each outlet and location of your restaurant.
          </p>
        </div>

        {!loading && (
          <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {branches.length} {branches.length === 1 ? 'Branch' : 'Branches'}
          </span>
        )}
      </div>

      {/* Add Branch Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Add a branch
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Create a new outlet to start adding tables and QR codes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            id="branchName"
            label="Branch name"
            required
            value={form.name}
            onChange={setField('name')}
          />
          <FormField
            id="branchAddress"
            label="Address (optional)"
            value={form.address}
            onChange={setField('address')}
          />
          <FormField
            id="branchPhone"
            label="Phone (optional)"
            value={form.phone}
            onChange={setField('phone')}
          />

          <div className="flex justify-end pt-1 sm:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? 'Saving...' : '+ Add branch'}
            </button>
          </div>
        </form>

        {(error || notice) && (
          <div className="mt-4 space-y-2">
            {error && <Alert kind="error">{error}</Alert>}
            {notice && <Alert kind="success">{notice}</Alert>}
          </div>
        )}
      </section>

      {/* Branches Grid */}
      <section>
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-12 shadow-xs">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
            <p className="mt-3 text-sm font-medium text-slate-500">
              Loading branches...
            </p>
          </div>
        ) : branches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-800">No branches yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Use the form above to add your first restaurant branch.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {branches.map((b) => (
              <div
                key={b.id}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-150 hover:border-orange-200 hover:shadow-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-orange-600 ring-1 ring-orange-100">
                  {b.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <h3 className="truncate text-base font-bold text-slate-900">
                    {b.name}
                  </h3>

                  <div className="flex items-start gap-2 text-xs text-slate-500 sm:text-sm">
                    <span className="mt-0.5 shrink-0 text-slate-400">📍</span>
                    <span className="leading-snug">
                      {b.address || 'No address added'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                    <span className="shrink-0 text-slate-400">📞</span>
                    <span>{b.phone || 'No phone added'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}