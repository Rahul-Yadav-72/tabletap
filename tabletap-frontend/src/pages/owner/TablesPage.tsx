import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ownerApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import Alert from '../../components/Alert'
import FormField from '../../components/FormField'
import QrModal from '../../components/QrModal'
import type { Branch, TableItem } from '../../types/restaurant'

export default function TablesPage() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [tables, setTables] = useState<TableItem[]>([])
  const [filterBranchId, setFilterBranchId] = useState<number | ''>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formBranchId, setFormBranchId] = useState<number | ''>('')
  const [tableNumber, setTableNumber] = useState('')
  const [capacity, setCapacity] = useState('4')
  const [saving, setSaving] = useState(false)
  const [qrTable, setQrTable] = useState<TableItem | null>(null)

  const loadTables = useCallback(async (branchId: number | '') => {
    try {
      setTables(await ownerApi.listTables(branchId === '' ? undefined : branchId))
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load tables'))
    }
  }, [])

  useEffect(() => {
    ownerApi
      .listBranches()
      .then((list) => {
        setBranches(list)
        if (list.length > 0) setFormBranchId(list[0].id)
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load branches')))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void loadTables(filterBranchId)
  }, [filterBranchId, loadTables])

  const replaceTable = (updated: TableItem) =>
    setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (formBranchId === '') {
      setError('Please choose a branch first')
      return
    }
    setError('')
    setNotice('')
    setSaving(true)
    try {
      const created = await ownerApi.createTable({
        branchId: formBranchId,
        tableNumber: tableNumber.trim(),
        capacity: Number(capacity),
      })
      setNotice(`Table ${created.tableNumber} created`)
      setTableNumber('')
      await loadTables(filterBranchId)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create the table'))
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (table: TableItem) => {
    setError('')
    setNotice('')
    try {
      replaceTable(await ownerApi.setTableActive(table.id, !table.active))
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update the table'))
    }
  }

  const regenerate = async (table: TableItem) => {
    const ok = window.confirm(
      `Generate a new QR code for table ${table.tableNumber}? The printed QR code will stop working.`,
    )
    if (!ok) return
    setError('')
    try {
      replaceTable(await ownerApi.regenerateQr(table.id))
      setQrTable(null)
      setNotice(`New QR code generated for table ${table.tableNumber}. Print and replace the old one.`)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not regenerate the QR code'))
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tables and QR codes</h1>
        <p className="text-slate-500">Every table gets its own QR code that opens your menu.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-semibold text-slate-800">Add a table</h2>
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="formBranch" className="mb-1 block text-sm font-medium text-slate-700">Branch</label>
            <select
              id="formBranch"
              value={formBranchId}
              onChange={(e) => setFormBranchId(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              {branches.length === 0 && <option value="">No branches</option>}
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <FormField id="tableNumber" label="Table number" required maxLength={20} placeholder="T1" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} />
          <FormField id="capacity" type="number" label="Seats" min={1} max={50} required value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving || loading}
              className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {saving ? 'Adding...' : 'Add table'}
            </button>
          </div>
        </form>
        <div className="mt-4 space-y-2">
          {error && <Alert kind="error">{error}</Alert>}
          {notice && <Alert kind="success">{notice}</Alert>}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="font-semibold text-slate-800">Your tables ({tables.length})</h2>
          <select
            aria-label="Filter by branch"
            value={filterBranchId}
            onChange={(e) => setFilterBranchId(e.target.value === '' ? '' : Number(e.target.value))}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="">All branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Table</th>
                <th className="px-4 py-3 font-medium">Branch</th>
                <th className="px-4 py-3 font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tables.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No tables yet. Add your first one above.</td></tr>
              )}
              {tables.map((t) => (
                <tr key={t.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">{t.tableNumber}</td>
                  <td className="px-4 py-3 text-slate-500">{t.branchName}</td>
                  <td className="px-4 py-3 text-slate-500">{t.capacity}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${t.active ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                      {t.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => setQrTable(t)} className="rounded-md bg-slate-800 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700">QR code</button>
                      <button onClick={() => toggleActive(t)} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        {t.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => regenerate(t)} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">New QR</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {qrTable && <QrModal table={qrTable} onClose={() => setQrTable(null)} />}
    </div>
  )
}