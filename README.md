# @lampas-runners/brand

Design System oficial das aplicações Lampas Runners.

Este repositório é a fonte única de verdade para identidade visual, tokens, tipografia, logótipos e componentes partilhados.

## Instalação

Enquanto o pacote não estiver publicado num registry npm, pode ser consumido diretamente a partir do GitHub:

```bash
npm install git+https://github.com/Lampas-Runners/brand.git#v1.0.0
```

Se o repositório for privado, cada ambiente de build precisa de credenciais GitHub com acesso ao repositório. Não colocar tokens no código ou em URLs versionadas.

## Utilização

Importar uma vez no ponto de entrada da aplicação:

```css
@import "@lampas-runners/brand";
```

Ou:

```ts
import "@lampas-runners/brand";
```

Os tokens ficam disponíveis como variáveis CSS `--lr-*`. Os componentes partilhados usam a classe `lr-brand` e os nomes `lr-*`.

## Regras

- Não duplicar cores, fontes, logótipos ou estilos globais nas aplicações.
- Não redesenhar o cabeçalho ou rodapé sem atualizar primeiro este repositório.
- Cada aplicação pode acrescentar componentes funcionais próprios, mas deve respeitar os tokens e componentes oficiais.
- Alterações incompatíveis exigem nova versão principal.
- As aplicações fixam uma versão/tag; atualizações são explícitas e testadas.

Ver [BRANDING.md](./BRANDING.md).
