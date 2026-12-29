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
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tables &amp; QR codes
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Every table gets its own QR code that opens your live menu.
          </p>
        </div>

        {!loading && (
          <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {tables.length} {tables.length === 1 ? 'Table' : 'Tables'}
          </span>
        )}
      </div>

      {/* Add Table Form */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Add a table
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Select a branch, assign a table number, and set its seating capacity.
          </p>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="formBranch" className="mb-1.5 block text-sm font-medium text-slate-700">
              Branch
            </label>
            <select
              id="formBranch"
              value={formBranchId}
              onChange={(e) => setFormBranchId(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
            >
              {branches.length === 0 && <option value="">No branches</option>}
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <FormField
            id="tableNumber"
            label="Table number"
            required
            maxLength={20}
            placeholder="T1"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
          />

          <FormField
            id="capacity"
            type="number"
            label="Seats"
            min={1}
            max={50}
            required
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />

          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving || loading}
              className="w-full rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Adding...' : '+ Add table'}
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

      {/* Tables List */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3.5">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Your tables{' '}
            <span className="text-sm font-normal text-slate-400">({tables.length})</span>
          </h2>

          <select
            aria-label="Filter by branch"
            value={filterBranchId}
            onChange={(e) => setFilterBranchId(e.target.value === '' ? '' : Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-xs outline-none transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
          >
            <option value="">All branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/40 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Table</th>
                <th className="px-5 py-3.5">Branch</th>
                <th className="px-5 py-3.5">Seats</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tables.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                    No tables yet. Add your first one above.
                  </td>
                </tr>
              )}
              {tables.map((t) => (
                <tr key={t.id} className="transition-colors hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-xs font-bold text-orange-600 ring-1 ring-orange-100">
                        {t.tableNumber}
                      </span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{t.branchName}</td>
                  <td className="px-5 py-3.5 text-slate-600">{t.capacity} seats</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                        t.active
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                          : 'bg-slate-100 text-slate-600 ring-slate-200'
                      }`}
                    >
                      {t.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setQrTable(t)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-slate-800"
                      >
                        QR code
                      </button>
                      <button
                        onClick={() => toggleActive(t)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50"
                      >
                        {t.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => regenerate(t)}
                        className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition-all hover:bg-orange-100"
                      >
                        New QR
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="divide-y divide-slate-100 md:hidden">
          {tables.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-slate-400">
              No tables yet. Add your first one above.
            </p>
          )}
          {tables.map((t) => (
            <div key={t.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xs font-bold text-orange-600 ring-1 ring-orange-100">
                    {t.tableNumber}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Table {t.tableNumber}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t.branchName} · {t.capacity} seats
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                    t.active
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                      : 'bg-slate-100 text-slate-600 ring-slate-200'
                  }`}
                >
                  {t.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setQrTable(t)}
                  className="rounded-lg bg-slate-900 px-2 py-2 text-xs font-semibold text-white transition-all hover:bg-slate-800"
                >
                  QR code
                </button>
                <button
                  onClick={() => toggleActive(t)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50"
                >
                  {t.active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => regenerate(t)}
                  className="rounded-lg border border-orange-200 bg-orange-50 px-2 py-2 text-xs font-semibold text-orange-700 transition-all hover:bg-orange-100"
                >
                  New QR
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {qrTable && <QrModal table={qrTable} onClose={() => setQrTable(null)} />}
    </div>
  )
}