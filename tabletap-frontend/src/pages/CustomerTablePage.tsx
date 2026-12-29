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
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
        <p className="mt-4 text-sm font-medium text-slate-500">Loading menu...</p>
      </div>
    )
  }

  if (error || !menu) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl">
            😕
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            QR code not valid
          </h1>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <div className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600">
            Please ask the restaurant staff for a valid table QR code.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-14 text-slate-900">
      {/* Top Hero Header */}
      <header className="relative overflow-hidden bg-slate-900 text-white">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-orange-600/15 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-orange-200 backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                Welcome to TableTap
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {menu.restaurantName}
              </h1>
              <p className="text-sm text-slate-300">{menu.branchName}</p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/25">
              <span>Table</span>
              <span className="rounded-lg bg-white px-2 py-0.5 text-orange-600">
                {menu.tableNumber}
              </span>
            </div>
          </div>
        </div>
      </header>

      {menu.categories.length === 0 ? (
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
            <p className="text-base font-semibold text-slate-800">
              Menu is being prepared
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Please check back in a moment or ask our staff for assistance.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Sticky Category Pills */}
          <nav className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
            <div className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
              {menu.categories.map((c) => (
                <a
                  key={c.id}
                  href={`#cat-${c.id}`}
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
                >
                  {c.name}
                </a>
              ))}
            </div>
          </nav>

          {/* Menu Sections */}
          <main className="mx-auto max-w-5xl space-y-8 px-4 pt-6 sm:px-6 sm:pt-8">
            {menu.categories.map((category) => (
              <section
                key={category.id}
                id={`cat-${category.id}`}
                className="scroll-mt-20"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                    {category.name}
                  </h2>
                  <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                    {category.items.length} items
                  </span>
                </div>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  {category.items.map((item) => {
                    const image = thumbUrl(item.imageUrl, 240)
                    return (
                      <li
                        key={item.id}
                        className={`group flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all duration-150 ${
                          item.available
                            ? 'hover:border-orange-200 hover:shadow-md'
                            : 'bg-slate-50/70 opacity-65'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start gap-2">
                              <div className="mt-1 shrink-0">
                                <VegMark veg={item.veg} />
                              </div>
                              <h3 className="text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                                {item.name}
                              </h3>
                            </div>

                            <div className="mt-1.5 text-sm font-bold text-slate-900">
                              {formatPrice(item.price)}
                            </div>

                            {item.description && (
                              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                                {item.description}
                              </p>
                            )}
                          </div>

                          {!item.available && (
                            <div className="mt-3">
                              <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-600 ring-1 ring-red-100">
                                Sold out
                              </span>
                            </div>
                          )}
                        </div>

                        {image && (
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-28">
                            <img
                              src={image}
                              alt={item.name}
                              className={`h-full w-full object-cover transition-transform duration-300 ${
                                item.available ? 'group-hover:scale-105' : 'grayscale'
                              }`}
                            />
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}

            {/* Footer Note */}
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-4 text-center">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                Ordering from your phone is coming soon. For now, please tell our
                staff what you would like.
              </p>
            </div>
          </main>
        </>
      )}
    </div>
  )
}