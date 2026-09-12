import Logo from './Logo'

function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white">
      <Logo size={80} animated />

      <p className="mt-6 text-sm font-medium tracking-wider text-slate-400">
        {message}
      </p>

      <div className="mt-4 flex gap-1.5">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" style={{ animationDelay: '0ms' }} />
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" style={{ animationDelay: '150ms' }} />
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}

export default LoadingScreen