export default function Badge({ children, variant = 'default' }) {
  const styles = {
    default: 'bg-sand text-muted',
    verified: 'bg-forest/10 text-forest',
    active: 'bg-emerald-100 text-emerald-700',
    full: 'bg-amber-100 text-amber-700',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  )
}