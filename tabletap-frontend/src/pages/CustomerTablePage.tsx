import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { thumbUrl } from '../api/cloudinary'
import { publicApi } from '../api/endpoints'
import { getErrorMessage } from '../api/errors'
import VegMark from '../components/VegMark'
import { formatPrice } from '../lib/format'
import type { PublicMenu } from '../types/menu'

export default function CustomerTablePage() {
  const { token } = useParams<{ token: string }>()
  const [menu, setMenu] = useState<PublicMenu | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    publicApi
      .getMenu(token)
      .then(setMenu)
      .catch((err) => setError(getErrorMessage(err, 'This QR code is not valid')))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Loading menu...</div>
  }

  if (error || !menu) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
          <div className="text-5xl">😕</div>
          <h1 className="mt-3 text-xl font-bold text-slate-800">QR code not valid</h1>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <p className="mt-4 text-sm text-slate-500">Please ask the staff for help.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-white pb-10">
      <header className="bg-orange-500 px-5 py-6 text-white">
        <p className="text-xs uppercase tracking-wide opacity-80">Welcome to</p>
        <h1 className="text-2xl font-bold">{menu.restaurantName}</h1>
        <p className="text-sm opacity-90">{menu.branchName}</p>
        <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-orange-600">
          Table {menu.tableNumber}
        </span>
      </header>

      {menu.categories.length === 0 ? (
        <p className="px-5 py-10 text-center text-slate-500">The menu is being prepared. Please check back soon.</p>
      ) : (
        <>
          <nav className="sticky top-0 z-10 flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3">
            {menu.categories.map((c) => (
              <a
                key={c.id}
                href={`#cat-${c.id}`}
                className="shrink-0 rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-700"
              >
                {c.name}
              </a>
            ))}
          </nav>

          {menu.categories.map((category) => (
            <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-14 px-4 pt-5">
              <h2 className="mb-3 text-lg font-bold text-slate-800">{category.name}</h2>
              <ul className="divide-y divide-slate-100">
                {category.items.map((item) => {
                  const image = thumbUrl(item.imageUrl, 240)
                  return (
                    <li key={item.id} className={`flex gap-3 py-4 ${item.available ? '' : 'opacity-50'}`}>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <VegMark veg={item.veg} />
                          <span className="font-semibold text-slate-800">{item.name}</span>
                        </div>
                        <div className="mt-1 font-medium text-slate-800">{formatPrice(item.price)}</div>
                        {item.description && <p className="mt-1 text-sm text-slate-500">{item.description}</p>}
                        {!item.available && (
                          <span className="mt-2 inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                            Sold out
                          </span>
                        )}
                      </div>
                      {image && <img src={image} alt={item.name} className="h-20 w-24 shrink-0 rounded-lg object-cover" />}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}

          <p className="mt-8 px-5 text-center text-xs text-slate-400">
            Ordering from your phone is coming soon. For now, please tell the staff what you would like.
          </p>
        </>
      )}
    </div>
  )
}