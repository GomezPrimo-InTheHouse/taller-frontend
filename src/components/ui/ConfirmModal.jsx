// ============================================================
// MODAL DE CONFIRMACIÓN
// Reemplaza el confirm() del navegador
// ============================================================

import Button from './Button.jsx'

export default function ConfirmModal({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.5)' }}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-5 flex flex-col gap-4"
        style={{
          background: 'var(--bg-primary)',
          border: '0.5px solid var(--border)',
        }}
      >
        {/* Título */}
        <div>
          <h3
            className="text-base font-medium"
            style={{ color: 'var(--text-primary)' }}
          >
            {title || '¿Estás seguro?'}
          </h3>
          {message && (
            <p
              className="text-sm mt-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              {message}
            </p>
          )}
        </div>

        {/* Botones */}
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="danger" fullWidth onClick={onConfirm}>
            Confirmar
          </Button>
        </div>
      </div>
    </div>
  )
}