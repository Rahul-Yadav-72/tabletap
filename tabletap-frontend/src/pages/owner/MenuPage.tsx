import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { thumbUrl, uploadImage } from '../../api/cloudinary'
import { menuApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/errors'
import Alert from '../../components/Alert'
import FormField from '../../components/FormField'
import VegMark from '../../components/VegMark'
import { formatPrice } from '../../lib/format'
import type { MenuCategory, MenuItem } from '../../types/menu'

interface ItemForm {
  categoryId: number | ''
  name: string
  description: string
  price: string
  veg: boolean
  imageUrl: string
}

const emptyForm: ItemForm = {
  categoryId: '',
  name: '',
  description: '',
  price: '',
  veg: true,
  imageUrl: '',
}

export default function MenuPage() {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [form, setForm] = useState<ItemForm>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      const [cats, its] = await Promise.all([menuApi.listCategories(), menuApi.listItems()])
      setCategories(cats)
      setItems(its)
      setForm((prev) =>
        prev.categoryId === '' && cats.length > 0 ? { ...prev, categoryId: cats[0].id } : prev,
      )
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load the menu'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const resetForm = () => {
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? '' })
    setEditingId(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  const addCategory = async (e: FormEvent) => {
    e.preventDefault()
    clearMessages()
    try {
      await menuApi.createCategory({ name: categoryName.trim(), sortOrder: categories.length + 1 })
      setCategoryName('')
      setNotice('Category added')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add the category'))
    }
  }

  const toggleCategory = async (category: MenuCategory) => {
    clearMessages()
    try {
      await menuApi.setCategoryActive(category.id, !category.active)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update the category'))
    }
  }

  const startEdit = (item: MenuItem) => {
    clearMessages()
    setEditingId(item.id)
    setForm({
      categoryId: item.categoryId,
      name: item.name,
      description: item.description ?? '',
      price: String(item.price),
      veg: item.veg,
      imageUrl: item.imageUrl ?? '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    clearMessages()
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setForm((prev) => ({ ...prev, imageUrl: url }))
    } catch (err) {
      setError(getErrorMessage(err, 'Image upload failed'))
    } finally {
      setUploading(false)
    }
  }

  const submitItem = async (e: FormEvent) => {
    e.preventDefault()
    clearMessages()
    const categoryId = form.categoryId
    if (categoryId === '') {
      setError('Please add a category first, then choose it')
      return
    }
    const payload = {
      categoryId,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      veg: form.veg,
      imageUrl: form.imageUrl.trim(),
    }
    setSaving(true)
    try {
      if (editingId === null) {
        await menuApi.createItem(payload)
        setNotice(`"${payload.name}" added to the menu`)
      } else {
        await menuApi.updateItem(editingId, payload)
        setNotice(`"${payload.name}" updated`)
      }
      resetForm()
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the item'))
    } finally {
      setSaving(false)
    }
  }

  const toggleAvailable = async (item: MenuItem) => {
    clearMessages()
    try {
      const updated = await menuApi.setItemAvailable(item.id, !item.available)
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update the item'))
    }
  }

  const archive = async (item: MenuItem) => {
    if (!window.confirm(`Remove "${item.name}" from the menu?`)) return
    clearMessages()
    try {
      await menuApi.archiveItem(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      if (editingId === item.id) resetForm()
      setNotice(`"${item.name}" removed`)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not remove the item'))
    }
  }

  const preview = thumbUrl(form.imageUrl || null, 160)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Menu
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            What your customers see after scanning a table QR code.
          </p>
        </div>

        {!loading && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
              {categories.length} Categories
            </span>
            <span className="inline-flex items-center rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 ring-1 ring-orange-100">
              {items.length} Items
            </span>
          </div>
        )}
      </div>

      {error && <Alert kind="error">{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}

      {/* Categories Section */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Categories
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Click a category pill to hide or show it for customers.
          </p>
        </div>

        <form onSubmit={addCategory} className="mb-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            aria-label="New category name"
            required
            maxLength={80}
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="e.g. Starters, Main Course, Beverages"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 sm:max-w-xs"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20"
          >
            + Add category
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {categories.length === 0 && !loading && (
            <p className="text-sm text-slate-400">No categories yet.</p>
          )}
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => toggleCategory(c)}
              title={c.active ? 'Click to hide from customers' : 'Click to show to customers'}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                c.active
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 bg-slate-100 text-slate-500 line-through hover:bg-slate-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </section>

      {/* Add / Edit Item Form */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              {editingId === null ? 'Add a menu item' : 'Edit menu item'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Fill in the details below and upload a photo or paste an image URL.
            </p>
          </div>
          {editingId !== null && (
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 ring-1 ring-orange-200">
              Editing Mode
            </span>
          )}
        </div>

        <form onSubmit={submitItem} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="itemCategory" className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="itemCategory"
              required
              value={form.categoryId}
              onChange={(e) =>
                setForm({ ...form, categoryId: e.target.value === '' ? '' : Number(e.target.value) })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
            >
              {categories.length === 0 && <option value="">Add a category first</option>}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <FormField
            id="itemName"
            label="Item name"
            required
            maxLength={120}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <FormField
            id="itemPrice"
            type="number"
            label="Price (INR)"
            required
            min={0}
            max={99999.99}
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />

          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Type</span>
            <div className="grid grid-cols-2 gap-2.5">
              <label
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                  form.veg
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="veg"
                  checked={form.veg}
                  onChange={() => setForm({ ...form, veg: true })}
                  className="sr-only"
                />
                <VegMark veg /> Veg
              </label>

              <label
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                  !form.veg
                    ? 'border-red-300 bg-red-50 text-red-800 ring-1 ring-red-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="veg"
                  checked={!form.veg}
                  onChange={() => setForm({ ...form, veg: false })}
                  className="sr-only"
                />
                <VegMark veg={false} /> Non-veg
              </label>
            </div>
          </div>

          <div className="sm:col-span-2">
            <FormField
              id="itemDescription"
              label="Description (optional)"
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Photo (optional)</span>
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center gap-4">
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="h-16 w-20 rounded-xl border border-slate-200 object-cover shadow-xs"
                  />
                ) : (
                  <div className="flex h-16 w-20 items-center justify-center rounded-xl bg-white text-2xl ring-1 ring-slate-200">
                    🍽️
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-1.5">
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    onChange={handleFile}
                    disabled={uploading}
                    className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-orange-700 hover:file:bg-orange-100"
                  />
                  <div className="flex items-center gap-3">
                    {uploading && (
                      <span className="text-xs font-medium text-orange-600">Uploading...</span>
                    )}
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: '' })}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <input
                aria-label="Or paste an image URL"
                placeholder="...or paste an https image URL"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1 sm:col-span-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? 'Saving...' : editingId === null ? '+ Add item' : 'Save changes'}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition-all hover:bg-slate-50 sm:w-auto"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-12 shadow-xs">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
          <p className="mt-3 text-sm font-medium text-slate-500">Loading menu...</p>
        </div>
      )}

      {/* Menu Lists by Category */}
      {categories.map((category) => {
        const categoryItems = items.filter((i) => i.categoryId === category.id)
        return (
          <section
            key={category.id}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  {category.name}
                </h2>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200/80">
                  {categoryItems.length}
                </span>
              </div>
              {!category.active && (
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  Hidden from customers
                </span>
              )}
            </div>

            {categoryItems.length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-slate-400">
                No items in this category yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {categoryItems.map((item) => {
                  const image = thumbUrl(item.imageUrl, 160)
                  return (
                    <li
                      key={item.id}
                      className={`flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:gap-4 ${
                        item.available ? 'hover:bg-slate-50/50' : 'bg-slate-50/40'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        {image ? (
                          <img
                            src={image}
                            alt={item.name}
                            className={`h-14 w-16 shrink-0 rounded-xl object-cover ring-1 ring-slate-200/80 ${
                              item.available ? '' : 'grayscale opacity-70'
                            }`}
                          />
                        ) : (
                          <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl">
                            🍽️
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <VegMark veg={item.veg} />
                            <span className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                              {item.name}
                            </span>
                            {!item.available && (
                              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600 ring-1 ring-red-100">
                                Sold out
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
                            {item.description || 'No description'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <div className="text-sm font-bold text-slate-900 sm:text-base">
                          {formatPrice(item.price)}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => toggleAvailable(item)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50"
                          >
                            {item.available ? 'Mark sold out' : 'Back in stock'}
                          </button>
                          <button
                            onClick={() => startEdit(item)}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-slate-800"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => archive(item)}
                            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition-all hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}