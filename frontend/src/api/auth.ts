// Funções que conversam com as rotas de login do backend (/api/auth).
// O cookie de sessão é enviado e guardado pelo próprio navegador: o
// JavaScript nunca vê nem mexe nele (ele é HttpOnly).

export type ErroDeLogin = { mensagem: string; tentativasRestantes: number | null }

/** Pergunta ao backend se já existe uma sessão de login válida. */
export async function estouLogado(): Promise<boolean> {
  const resposta = await fetch('/api/auth/me')
  if (!resposta.ok) return false
  const dados: { logado: boolean } = await resposta.json()
  return dados.logado
}

/** Tenta entrar. Devolve null se deu certo, ou o erro para mostrar na tela. */
export async function entrar(email: string, senha: string, manterConectado: boolean): Promise<ErroDeLogin | null> {
  let resposta: Response
  try {
    resposta = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha, manter_conectado: manterConectado }),
    })
  } catch {
    return { mensagem: 'Não foi possível falar com o servidor. Ele está rodando?', tentativasRestantes: null }
  }

  if (resposta.ok) return null

  // 401 (dados errados) e 429 (bloqueado) trazem { detail: { mensagem, tentativas_restantes } }.
  try {
    const { detail } = await resposta.json()
    return { mensagem: detail.mensagem, tentativasRestantes: detail.tentativas_restantes }
  } catch {
    return { mensagem: 'Erro inesperado ao entrar. Tente de novo.', tentativasRestantes: null }
  }
}

/** Encerra a sessão. */
export async function sair(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' })
}
