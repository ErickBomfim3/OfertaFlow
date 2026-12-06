import type { ReactNode } from 'react'

function Cartao({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-borda bg-cartao ${className}`}>{children}</section>
}

export default Cartao
