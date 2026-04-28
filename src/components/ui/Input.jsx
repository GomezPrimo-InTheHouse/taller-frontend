export default function Input({ error, ...props }) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
      style={{
        background: 'var(--bg-secondary)',
        border: `0.5px solid ${error ? '#E24B4A' : 'var(--border)'}`,
        color: 'var(--text-primary)',
      }}
    />
  )
}