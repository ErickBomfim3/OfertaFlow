import type { ReactNode } from 'react'

// Gráfico de rosca (donut) em SVG.
// Cada fatia é um círculo só com a borda (stroke). O truque é o
// "strokeDasharray": desenha um traço do tamanho da fatia e deixa o resto do
// círculo vazio. O "strokeDashoffset" empurra o começo do traço para depois
// das fatias anteriores.

type Fatia = { nome: string; cor: string; valor: number }

const RAIO = 70
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

function GraficoDeRosca({ fatias, descricao, children }: { fatias: Fatia[]; descricao: string; children: ReactNode }) {
  const total = fatias.reduce((soma, f) => soma + f.valor, 0)
  const tamanhos = fatias.map((f) => (f.valor / total) * CIRCUNFERENCIA)
  // Onde cada fatia começa: a soma dos tamanhos das fatias anteriores.
  const inicios = tamanhos.map((_, i) => tamanhos.slice(0, i).reduce((soma, t) => soma + t, 0))

  return (
    <div className="relative size-42.5">
      {/* -rotate-90: a primeira fatia começa no topo (meio-dia), não à direita. */}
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
      {/* O texto do meio fica por cima do SVG. */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

export default GraficoDeRosca
