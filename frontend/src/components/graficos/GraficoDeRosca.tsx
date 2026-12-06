import type { ReactNode } from 'react'

type Fatia = { nome: string; cor: string; valor: number }

const RAIO = 70
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

function GraficoDeRosca({ fatias, descricao, children }: { fatias: Fatia[]; descricao: string; children: ReactNode }) {
  const total = fatias.reduce((soma, f) => soma + f.valor, 0)
  const tamanhos = fatias.map((f) => (f.valor / total) * CIRCUNFERENCIA)
  const inicios = tamanhos.map((_, i) => tamanhos.slice(0, i).reduce((soma, t) => soma + t, 0))

  return (
    <div className="relative size-42.5">
      <svg viewBox="0 0 170 170" className="size-full -rotate-90" role="img" aria-label={descricao}>
        <circle cx="85" cy="85" r={RAIO} fill="none" stroke="#10192b" strokeWidth="22" />
        {fatias.map((fatia, i) => {
          const tamanho = tamanhos[i]
          return (
            <circle
              key={fatia.nome}
              cx="85"
              cy="85"
              r={RAIO}
              fill="none"
              stroke={fatia.cor}
              strokeWidth="22"
              strokeDasharray={`${tamanho} ${CIRCUNFERENCIA - tamanho}`}
              strokeDashoffset={-inicios[i]}
            />
          )
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

export default GraficoDeRosca
