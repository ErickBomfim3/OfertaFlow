import CabecalhoDaPagina from '../components/CabecalhoDaPagina'

// Página "Produtos enviados". O conteúdo entra numa próxima etapa.
function Enviados() {
  return (
    <CabecalhoDaPagina
      titulo="Produtos enviados"
      descricao="Histórico das ofertas publicadas no canal do Telegram. Ofertas aprovadas que ainda aguardam publicação não aparecem aqui."
    />
  )
}

export default Enviados
