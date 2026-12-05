import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'

import { estouLogado } from '../api/auth'

// Envolve as páginas do painel: só mostra o conteúdo para quem está logado.
// Quem não está logado é mandado para /login.
//
// Isto é só conforto visual. A proteção de verdade está no backend: toda rota
// /api administrativa responde 401 sem login (exigir_login).
function RotaProtegida() {
  // null = ainda perguntando ao backend.
  const [logado, setLogado] = useState<boolean | null>(null)

  useEffect(() => {
    estouLogado()
      .then(setLogado)
      .catch(() => setLogado(false))
  }, [])

  if (logado === null) {
    return <p className="p-8 text-sm text-texto-sec">Carregando…</p>
  }
  // "replace" troca o endereço no histórico: o botão Voltar não traz de volta
  // a página bloqueada.
  return logado ? <Outlet /> : <Navigate to="/login" replace />
}

export default RotaProtegida
