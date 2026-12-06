from getpass import getpass

from app.auth.senha import gerar_hash

TAMANHO_MINIMO = 12


def main() -> None:
    senha = getpass("Digite a nova senha do painel: ")
    if len(senha) < TAMANHO_MINIMO:
        print(f"A senha precisa ter pelo menos {TAMANHO_MINIMO} caracteres.")
        return

    if getpass("Digite a senha de novo: ") != senha:
        print("As senhas não conferem. Nada foi gerado.")
        return

    print("\nCopie a linha abaixo para o seu .env:\n")
    print(f"ADMIN_PASSWORD_HASH='{gerar_hash(senha)}'")


if __name__ == "__main__":
    main()
