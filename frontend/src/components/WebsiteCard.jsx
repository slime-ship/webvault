import { Link, useNavigate } from 'react-router-dom'
import Avatar from './Avatar'
import { getMediaUrl } from '../utils/media'   // ← NEW

function WebsiteCard({ website }) {
  const navigate = useNavigate()

  // Build the image URL once
  const imageUrl = getMediaUrl(website.image)   // ← NEW

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-indigo-500/50">

      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-slate-800">
        {imageUrl ? (
          <img
            src={imageUrl}                          // ← USE THE HELPER
            alt={website.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-sm text-slate-500">No preview image</span>
          </div>
        )}

        <div className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur">
          {website.category}
        </div>

        {website.is_featured && (
          <div className="absolute right-4 top-4 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
            Featured
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-semibold text-white">
          {website.name}
        </h3>

        {website.owner_username && (
          <Link
            to={`/seller/${website.owner_username}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-2 inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-indigo-400"
          >
            <Avatar username={website.owner_username} size="sm" />
            by @{website.owner_username}
          </Link>
        )}

        <p className="mt-2 line-clamp-2 text-sm text-slate-400">
          {website.short_description || website.description}
        </p>

        {/* Pricing */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-slate-800/70 p-3">
            <p className="text-xs text-slate-500">Buy</p>
            <p className="mt-1 font-semibold text-white">${website.buy_price}</p>
          </div>
          <div className="rounded-lg bg-slate-800/70 p-3">
            <p className="text-xs text-slate-500">Installment</p>
            <p className="mt-1 font-semibold text-white">
              ${website.installment_price}
              <span className="text-xs text-slate-500">/mo</span>
            </p>
          </div>
          <div className="rounded-lg bg-slate-800/70 p-3">
            <p className="text-xs text-slate-500">Rent</p>
            <p className="mt-1 font-semibold text-white">
              ${website.rental_price}
              <span className="text-xs text-slate-500">/mo</span>
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-5 flex gap-2">
          <button
            onClick={() => navigate(`/website/${website.id}`)}
            className="flex-1 rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            View Details
          </button>

          {website.live_url && (
            <a
              href={website.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Live ↗
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default WebsiteCard