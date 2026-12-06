import time

MAX_TENTATIVAS = 5
JANELA_EM_SEGUNDOS = 15 * 60


class LimiteDeTentativas:
    def __init__(self, maximo: int = MAX_TENTATIVAS, janela: int = JANELA_EM_SEGUNDOS) -> None:
        self.maximo = maximo
        self.janela = janela
        self._falhas: dict[str, list[float]] = {}

    def _falhas_recentes(self, ip: str) -> list[float]:
        agora = time.monotonic()
        recentes = [t for t in self._falhas.get(ip, []) if agora - t < self.janela]
        self._falhas[ip] = recentes
        return recentes

    def esta_bloqueado(self, ip: str) -> bool:
        return len(self._falhas_recentes(ip)) >= self.maximo

    def segundos_ate_liberar(self, ip: str) -> int:
        recentes = self._falhas_recentes(ip)
        if len(recentes) < self.maximo:
            return 0
        return max(1, int(self.janela - (time.monotonic() - recentes[0])) + 1)

    def tentativas_restantes(self, ip: str) -> int:
        return max(0, self.maximo - len(self._falhas_recentes(ip)))

    def registrar_falha(self, ip: str) -> None:
        self._falhas_recentes(ip).append(time.monotonic())

    def limpar(self, ip: str) -> None:
        self._falhas.pop(ip, None)

    def limpar_tudo(self) -> None:
        self._falhas.clear()


limite_de_login = LimiteDeTentativas()
