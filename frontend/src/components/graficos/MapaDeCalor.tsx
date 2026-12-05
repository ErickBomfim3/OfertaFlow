// Mapa de calor: uma tabela em que a cor de cada célula fica mais forte
// quanto maior o número. A cor é calculada misturando o azul mais escuro
// (#1a2740, valor 0) com o azul mais forte (#3b82f6, o maior valor).

const MAIS_FRACO = [0x1a, 0x27, 0x40]
const MAIS_FORTE = [0x3b, 0x82, 0xf6]

// Mistura as duas cores. proporcao = 0 → cor fraca, 1 → cor forte.
function corDaIntensidade(proporcao: number): string {
  const [r, g, b] = MAIS_FRACO.map((fraco, i) => Math.round(fraco + (MAIS_FORTE[i] - fraco) * proporcao))
  return `rgb(${r}, ${g}, ${b})`
}

// Legenda "Menos ■■■■■ Mais", com 5 tons da mesma escala.
export function LegendaDeIntensidade() {
  return (
    <div className="flex items-center gap-1 text-[10px] text-texto-sec">
      Menos
      {[0, 0.25, 0.5, 0.75, 1].map((proporcao) => (
        <span key={proporcao} className="size-3.5 rounded-[3px]" style={{ backgroundColor: corDaIntensidade(proporcao) }} />
      ))}
      Mais
    </div>
  )
}

type Linha = { dia: string; valores: number[] }
type Props = { colunas: string[]; linhas: Linha[] }

function MapaDeCalor({ colunas, linhas }: Props) {
  const maior = Math.max(...linhas.flatMap((l) => l.valores))

  return (
    <table className="w-full border-separate border-spacing-1 text-center">
      <thead>
        <tr className="text-[10px] font-medium text-texto-sec">
          <th className="w-10" />
          {colunas.map((coluna) => (
            <th key={coluna} className="font-medium">
              {coluna}
            </th>
          ))}
          <th className="w-13 font-semibold">TOTAL</th>
        </tr>
      </thead>
      <tbody>
        {linhas.map((linha) => (
          <tr key={linha.dia}>
            <th className="text-left text-[11px] font-medium text-rotulo">{linha.dia}</th>
            {linha.valores.map((valor, i) => {
              const proporcao = valor / maior
              const pico = valor === maior
              return (
                <td
                  key={colunas[i]}
                  title={`${linha.dia}, ${colunas[i]}: ${valor} publicações`}
                  style={{ backgroundColor: corDaIntensidade(proporcao) }}
                  className={`h-8 rounded-[5px] text-[11px] ${proporcao >= 0.6 ? 'font-semibold text-white' : 'font-medium text-texto-sec'} ${pico ? 'outline-[1.5px] outline-[#91bdff]' : ''}`}
                >
                  {valor}
                </td>
              )
            })}
            <td className="text-xs font-semibold">{linha.valores.reduce((soma, v) => soma + v, 0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default MapaDeCalor
