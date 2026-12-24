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

  const setField = (key: keyof typeof emptyForm) => (e: ChangeEvent<HTMLInputElement>) =>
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
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Branches</h1>
        <p className="text-slate-500">Each outlet of your restaurant is a branch.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-semibold text-slate-800">Add a branch</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
          <FormField id="branchName" label="Branch name" required value={form.name} onChange={setField('name')} />
          <FormField id="branchAddress" label="Address (optional)" value={form.address} onChange={setField('address')} />
          <FormField id="branchPhone" label="Phone (optional)" value={form.phone} onChange={setField('phone')} />
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Add branch'}
            </button>
          </div>
        </form>
        <div className="mt-4 space-y-2">
          {error && <Alert kind="error">{error}</Alert>}
          {notice && <Alert kind="success">{notice}</Alert>}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {loading && <p className="text-slate-400">Loading...</p>}
        {branches.map((b) => (
          <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="font-semibold text-slate-800">{b.name}</div>
            <div className="mt-1 text-sm text-slate-500">{b.address ?? 'No address added'}</div>
            <div className="text-sm text-slate-500">{b.phone ?? 'No phone added'}</div>
          </div>
        ))}
      </section>
    </div>
  )
}