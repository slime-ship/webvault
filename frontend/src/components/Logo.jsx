function Logo({ size = 40, animated = false, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={className}
      aria-label="WebVault"
    >
      <defs>
        <linearGradient id="wv-brand" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      <rect width="512" height="512" rx="112" fill="#0f172a" />

      {/* Outer ring — spins when animated */}
      <circle
        cx="256"
        cy="256"
        r="170"
        fill="none"
        stroke="url(#wv-brand)"
        strokeWidth="28"
        opacity="0.35"
        style={
          animated
            ? {
                transformOrigin: '256px 256px',
                animation: 'wv-spin 2s linear infinite',
              }
            : undefined
        }
      />

      {/* V shape */}
      <path
        d="M156 176 L256 336 L356 176"
        fill="none"
        stroke="url(#wv-brand)"
        strokeWidth="56"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center dot */}
      <circle cx="256" cy="256" r="14" fill="#a855f7" />
    </svg>
  )
}

export default Logo