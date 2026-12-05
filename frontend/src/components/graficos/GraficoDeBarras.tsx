// Gráfico de barras agrupadas em SVG: para cada intervalo, uma barra de cada
// série, lado a lado, com o valor escrito em cima.

type Serie = { nome: string; cor: string; valores: number[] }
type Props = { rotulos: string[]; series: Serie[]; maximo: number; passo: number; descricao: string }

const LARGURA = 700
const ALTURA = 230
const MARGEM = { esquerda: 34, direita: 8, topo: 18, base: 26 }
const AREA_L = LARGURA - MARGEM.esquerda - MARGEM.direita
const AREA_A = ALTURA - MARGEM.topo - MARGEM.base
const LARGURA_DA_BARRA = 24
const ESPACO_ENTRE_BARRAS = 6

function GraficoDeBarras({ rotulos, series, maximo, passo, descricao }: Props) {
  const larguraDoGrupo = AREA_L / rotulos.length
  // Centro de cada grupo de barras.
  const centro = (i: number) => MARGEM.esquerda + larguraDoGrupo * (i + 0.5)
  const y = (valor: number) => MARGEM.topo + AREA_A - (valor / maximo) * AREA_A
  const larguraDasBarras = series.length * LARGURA_DA_BARRA + (series.length - 1) * ESPACO_ENTRE_BARRAS
  const linhasDaGrade = Array.from({ length: maximo / passo + 1 }, (_, i) => i * passo)

  return (
    <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="h-auto w-full" role="img" aria-label={descricao}>
      {linhasDaGrade.map((valor) => (
        <g key={valor}>
          <line x1={MARGEM.esquerda} x2={LARGURA - MARGEM.direita} y1={y(valor)} y2={y(valor)} stroke="#263247" strokeOpacity={valor === 0 ? 1 : 0.6} />
          <text x={MARGEM.esquerda - 8} y={y(valor) + 3} textAnchor="end" fontSize="10" fill="#9aaac1">
            {valor}
          </text>
        </g>
      ))}

      {rotulos.map((rotulo, i) => (
        <g key={rotulo}>
          {series.map((serie, s) => {
            const valor = serie.valores[i]
            const inicio = centro(i) - larguraDasBarras / 2 + s * (LARGURA_DA_BARRA + ESPACO_ENTRE_BARRAS)
            return (
              <g key={serie.nome}>
                <rect x={inicio} y={y(valor)} width={LARGURA_DA_BARRA} height={y(0) - y(valor)} rx="3" fill={serie.cor} />
                <text x={inicio + LARGURA_DA_BARRA / 2} y={y(valor) - 5} textAnchor="middle" fontSize="10" fontWeight="500" fill="#c3cddb">
                  {valor}
                </text>
              </g>
            )
          })}
          <text x={centro(i)} y={ALTURA - 6} textAnchor="middle" fontSize="10" fill="#9aaac1">
            {rotulo}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default GraficoDeBarras
