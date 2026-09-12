// Deterministic color based on username
const COLORS = [
  'bg-red-500',    'bg-orange-500',  'bg-amber-500',   'bg-yellow-500',
  'bg-lime-500',   'bg-green-500',   'bg-emerald-500', 'bg-teal-500',
  'bg-cyan-500',   'bg-sky-500',     'bg-blue-500',    'bg-indigo-500',
  'bg-violet-500', 'bg-purple-500',  'bg-fuchsia-500', 'bg-pink-500',
  'bg-rose-500',
]

function hashUsername(username = '') {
  let hash = 0
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash)
  }
  return Math.abs(hash) % COLORS.length
}

function Avatar({ username = '?', size = 'md', className = '' }) {
  const color = COLORS[hashUsername(username)]
  const initial = (username[0] || '?').toUpperCase()

  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-xl',
    xl: 'h-20 w-20 text-3xl',
  }[size] || 'h-10 w-10 text-sm'

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${color} ${sizeClasses} ${className}`}
      title={username}
    >
      {initial}
    </div>
  )
}

export default Avatar