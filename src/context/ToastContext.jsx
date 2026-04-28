// ============================================================
// CONTEXTO GLOBAL DE TOAST
// Permite mostrar notificaciones desde cualquier componente
// ============================================================

import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext()

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    // Se elimina automáticamente después de 3 segundos
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} />
    </ToastContext.Provider>
  )
}

function ToastContainer({ toasts }) {
  if (!toasts.length) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
          style={{
            background: toast.type === 'success' ? '#EAF3DE'
                      : toast.type === 'error'   ? '#FCEBEB'
                      : '#E6F1FB',
            color: toast.type === 'success' ? '#27500A'
                 : toast.type === 'error'   ? '#791F1F'
                 : '#0C447C',
            border: `0.5px solid ${
              toast.type === 'success' ? '#C0DD97'
            : toast.type === 'error'   ? '#F09595'
            : '#B5D4F4'
            }`,
            minWidth: '220px',
          }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}

export function useToast() {
  return useContext(ToastContext)
}