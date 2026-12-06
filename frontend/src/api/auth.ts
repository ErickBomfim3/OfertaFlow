export type ErroDeLogin = { mensagem: string; tentativasRestantes: number | null }

export async function estouLogado(): Promise<boolean> {
  const resposta = await fetch('/api/auth/me')
  if (!resposta.ok) return false
  const dados: { logado: boolean } = await resposta.json()
  return dados.logado
}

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

  try {
    const { detail } = await resposta.json()
    return { mensagem: detail.mensagem, tentativasRestantes: detail.tentativas_restantes }
  } catch {
    return { mensagem: 'Erro inesperado ao entrar. Tente de novo.', tentativasRestantes: null }
  }
}

export async function sair(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' })
}
