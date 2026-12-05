// Gráfico de linhas em SVG, feito à mão (sem biblioteca).
// Cada série vira uma <polyline> que liga os pontos. A primeira série ganha
// também uma área pintada embaixo, com um degradê que some para baixo.

type Serie = { nome: string; cor: string; valores: number[] }
type Props = { rotulos: string[]; series: Serie[]; maximo: number; passo: number; descricao: string }

// Tamanho do desenho em "unidades do SVG". O navegador estica tudo por igual
// para caber na largura do cartão (viewBox).
const LARGURA = 700
const ALTURA = 270
const MARGEM = { esquerda: 34, direita: 28, topo: 20, base: 26 }
const AREA_L = LARGURA - MARGEM.esquerda - MARGEM.direita
const AREA_A = ALTURA - MARGEM.topo - MARGEM.base

function GraficoDeLinhas({ rotulos, series, maximo, passo, descricao }: Props) {
  // Converte "posição na lista" e "valor" em coordenadas x e y do desenho.
  // No SVG o y cresce para baixo, por isso o "ALTURA - ...".
  const x = (i: number) => MARGEM.esquerda + (i * AREA_L) / (rotulos.length - 1)
  const y = (valor: number) => MARGEM.topo + AREA_A - (valor / maximo) * AREA_A
  const linhasDaGrade = Array.from({ length: maximo / passo + 1 }, (_, i) => i * passo)

  return (
    <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="h-auto w-full" role="img" aria-label={descricao}>
      <defs>
        <linearGradient id="degrade-da-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={series[0].cor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={series[0].cor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {linhasDaGrade.map((valor) => (
        <g key={valor}>
          <line x1={MARGEM.esquerda} x2={LARGURA - MARGEM.direita} y1={y(valor)} y2={y(valor)} stroke="#263247" strokeOpacity={valor === 0 ? 1 : 0.6} />
          <text x={MARGEM.esquerda - 8} y={y(valor) + 3} textAnchor="end" fontSize="10" fill="#9aaac1">
            {valor}
          </text>
        </g>
      ))}

      {rotulos.map((rotulo, i) => (
        <text key={rotulo} x={x(i)} y={ALTURA - 6} textAnchor="middle" fontSize="10" fill="#9aaac1">
          {rotulo}
        </text>
      ))}

      <polygon
        points={`${x(0)},${y(0)} ${series[0].valores.map((v, i) => `${x(i)},${y(v)}`).join(' ')} ${x(rotulos.length - 1)},${y(0)}`}
        fill="url(#degrade-da-area)"
      />

      {series.map((serie) => {
        const ultimo = serie.valores.length - 1
        const pico = serie.valores.indexOf(Math.max(...serie.valores))
        return (
          <g key={serie.nome}>
            <polyline points={serie.valores.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={serie.cor} strokeWidth="2" />
            {serie.valores.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill={serie.cor} stroke="#172033" strokeWidth="2" />
            ))}
            {/* Escreve o valor só no pico e no último ponto, como no desenho. */}
            {[...new Set([pico, ultimo])].map((i) => (
              <text key={i} x={x(i)} y={y(serie.valores[i]) - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="#f3f6fc">
                {serie.valores[i]}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

export default GraficoDeLinhas
