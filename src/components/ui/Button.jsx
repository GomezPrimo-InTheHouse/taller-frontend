export default function Button({
  children,
  onClick,
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  type = 'button',
}) {
  const styles = {
    primary: {
      background: '#185FA5',
      color: '#ffffff',
      border: 'none',
    },
    secondary: {
      background: 'var(--bg-tertiary)',
      color: 'var(--text-secondary)',
      border: '0.5px solid var(--border)',
    },
    danger: {
      background: '#FCEBEB',
      color: '#791F1F',
      border: 'none',
    },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center justify-center gap-2
        px-4 py-2.5 rounded-xl text-sm font-medium
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      style={styles[variant] || styles.primary}
    >
      {children}
    </button>
  )
}