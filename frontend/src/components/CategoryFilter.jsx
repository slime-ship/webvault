function CategoryFilter({ value, onChange, categories }) {
  const displayCategories = ['All', ...categories]

  return (
    <div className="flex flex-wrap gap-2">
      {displayCategories.map((category) => {
        const isActive = value === category
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-500 hover:text-white'
            }`}
          >
            {category}
          </button>
        )
      })}
    </div>
  )
}

export default CategoryFilter