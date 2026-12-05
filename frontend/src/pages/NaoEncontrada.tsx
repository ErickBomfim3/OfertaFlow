import { Link } from 'react-router'

import CabecalhoDaPagina from '../components/CabecalhoDaPagina'

// Mostrada quando o endereço digitado não corresponde a nenhuma página.
function NaoEncontrada() {
  return (
    <>
      <CabecalhoDaPagina titulo="Página não encontrada" descricao="Este endereço não existe." />
      <Link to="/" className="text-[13px] font-semibold text-link hover:underline">
        Voltar ao Dashboard
      </Link>
    </>
  )
}

export default NaoEncontrada
