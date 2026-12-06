import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'

import { estouLogado } from '../api/auth'

function RotaProtegida() {
  const [logado, setLogado] = useState<boolean | null>(null)

  useEffect(() => {
    estouLogado()
      .then(setLogado)
      .catch(() => setLogado(false))
  }, [])

  if (logado === null) {
    return <p className="p-8 text-sm text-texto-sec">Carregando…</p>
  }
  return logado ? <Outlet /> : <Navigate to="/login" replace />
}

export default RotaProtegida
