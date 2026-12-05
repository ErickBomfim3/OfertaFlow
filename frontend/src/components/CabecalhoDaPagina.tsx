// Título e descrição que aparecem no topo de cada página do painel.
type Props = { titulo: string; descricao: string }

function CabecalhoDaPagina({ titulo, descricao }: Props) {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-[26px] font-semibold">{titulo}</h1>
      <p className="text-[13px] text-texto-sec">{descricao}</p>
    </header>
  )
}

export default CabecalhoDaPagina
