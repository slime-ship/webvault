function StarRating({ rating = 0, size = 'md', showValue = false }) {
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  }[size] || 'h-4 w-4'

  const fullStars = Math.floor(rating)
  const hasHalf = rating - fullStars >= 0.5

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= fullStars
        const half = !filled && i === fullStars + 1 && hasHalf
        return (
          <svg
            key={i}
            className={`${sizeClasses} ${
              filled || half ? 'text-yellow-400' : 'text-slate-700'
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            {half ? (
              <defs>
                <linearGradient id={`half-${i}`}>
                  <stop offset="50%" stopColor="currentColor" />
                  <stop offset="50%" stopColor="transparent" />
                </linearGradient>
              </defs>
            ) : null}
            <path
              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
              fill={half ? `url(#half-${i})` : 'currentColor'}
            />
          </svg>
        )
      })}
      {showValue && rating > 0 && (
        <span className="ml-1 text-xs text-slate-400">
          {Number(rating).toFixed(1)}
        </span>
      )}
    </div>
  )
}

export default StarRating