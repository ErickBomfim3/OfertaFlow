import { FlaskConical } from 'lucide-react'

// Faixa que avisa que a página mostra dados de exemplo, e não dados reais.
// Regra do projeto: nunca exibir dado inventado sem deixar isso claro.
function AvisoDadosFicticios() {
  return (
    <div
      role="note"
      className="flex items-center gap-2 rounded-lg border border-atencao/40 bg-atencao-fundo px-3.5 py-2 text-xs text-atencao-texto"
    >
      <FlaskConical size={15} aria-hidden />
      <span>
        <strong className="font-semibold">Dados fictícios.</strong> Esta página ainda não está ligada à Shopee nem
        ao Telegram: os números e produtos são só exemplos para ver a tela.
      </span>
    </div>
  )
}

export default AvisoDadosFicticios
