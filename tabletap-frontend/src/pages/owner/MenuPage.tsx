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
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Menu</h1>
        <p className="text-slate-500">What your customers see after scanning a table QR code.</p>
      </div>

      {error && <Alert kind="error">{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold text-slate-800">Categories</h2>
        <form onSubmit={addCategory} className="mb-4 flex gap-2">
          <input
            aria-label="New category name"
            required
            maxLength={80}
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="e.g. Starters"
            className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Add category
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
              className={`rounded-full border px-3 py-1 text-sm ${
                c.active
                  ? 'border-green-300 bg-green-50 text-green-700'
                  : 'border-slate-300 bg-slate-100 text-slate-500 line-through'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">Click a category to hide or show it for customers.</p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-semibold text-slate-800">
          {editingId === null ? 'Add a menu item' : 'Edit menu item'}
        </h2>
        <form onSubmit={submitItem} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="itemCategory" className="mb-1 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="itemCategory"
              required
              value={form.categoryId}
              onChange={(e) =>
                setForm({ ...form, categoryId: e.target.value === '' ? '' : Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              {categories.length === 0 && <option value="">Add a category first</option>}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <FormField id="itemName" label="Item name" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <FormField id="itemPrice" type="number" label="Price (INR)" required min={0} max={99999.99} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700">Type</span>
            <div className="flex gap-4 pt-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" name="veg" checked={form.veg} onChange={() => setForm({ ...form, veg: true })} />
                <VegMark veg /> Veg
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="veg" checked={!form.veg} onChange={() => setForm({ ...form, veg: false })} />
                <VegMark veg={false} /> Non-veg
              </label>
            </div>
          </div>
          <div className="sm:col-span-2">
            <FormField id="itemDescription" label="Description (optional)" maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="sm:col-span-2">
            <span className="mb-1 block text-sm font-medium text-slate-700">Photo (optional)</span>
            <div className="flex flex-wrap items-center gap-3">
              {preview && (
                <img src={preview} alt="Preview" className="h-16 w-20 rounded-lg border border-slate-200 object-cover" />
              )}
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                onChange={handleFile}
                disabled={uploading}
                className="text-sm"
              />
              {uploading && <span className="text-sm text-slate-500">Uploading...</span>}
              {form.imageUrl && (
                <button type="button" onClick={() => setForm({ ...form, imageUrl: '' })} className="text-sm text-red-600 hover:underline">
                  Remove photo
                </button>
              )}
            </div>
            <input
              aria-label="Or paste an image URL"
              placeholder="...or paste an https image URL"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId === null ? 'Add item' : 'Save changes'}
            </button>
            {editingId !== null && (
              <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {loading && <p className="text-slate-400">Loading...</p>}

      {categories.map((category) => {
        const categoryItems = items.filter((i) => i.categoryId === category.id)
        return (
          <section key={category.id} className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="font-semibold text-slate-800">
                {category.name}{' '}
                <span className="text-sm font-normal text-slate-400">({categoryItems.length})</span>
              </h2>
              {!category.active && (
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">Hidden from customers</span>
              )}
            </div>
            {categoryItems.length === 0 && (
              <p className="px-4 py-4 text-sm text-slate-400">No items in this category.</p>
            )}
            <ul className="divide-y divide-slate-100">
              {categoryItems.map((item) => {
                const image = thumbUrl(item.imageUrl, 160)
                return (
                  <li key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    {image ? (
                      <img src={image} alt={item.name} className="h-14 w-16 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-14 w-16 items-center justify-center rounded-lg bg-slate-100 text-xl">🍽️</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <VegMark veg={item.veg} />
                        <span className="font-medium text-slate-800">{item.name}</span>
                        {!item.available && (
                          <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Sold out</span>
                        )}
                      </div>
                      <div className="truncate text-sm text-slate-500">{item.description ?? 'No description'}</div>
                    </div>
                    <div className="font-semibold text-slate-800">{formatPrice(item.price)}</div>
                    <div className="flex gap-2">
                      <button onClick={() => toggleAvailable(item)} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        {item.available ? 'Mark sold out' : 'Back in stock'}
                      </button>
                      <button onClick={() => startEdit(item)} className="rounded-md bg-slate-800 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700">
                        Edit
                      </button>
                      <button onClick={() => archive(item)} className="rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50">
                        Remove
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}