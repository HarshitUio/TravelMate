import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search...' }) {
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-3 bg-white border border-sand rounded-xl px-4 py-3 shadow-sm focus-within:border-forest transition-colors">
      <Search size={18} className="text-muted flex-shrink-0" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-sm text-charcoal placeholder:text-muted outline-none"
      />
      <button
        type="submit"
        className="px-4 py-1.5 bg-forest text-cream text-sm font-medium rounded-lg hover:bg-forest-light transition-colors"
      >
        Search
      </button>
    </form>
  )
}