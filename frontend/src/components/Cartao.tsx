import type { ReactNode } from 'react'

// Caixa escura com borda e cantos arredondados, usada em quase todo o painel.
// "className" permite acrescentar classes de cada caso (espaçamento, largura...).
function Cartao({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-borda bg-cartao ${className}`}>{children}</section>
}

export default Cartao
