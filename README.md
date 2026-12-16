# @lampas-runners/brand

Design system oficial das aplicações Lampas Runners. É independente de React, Astro, Vue ou qualquer outro frontend.

## O que é transversal

- **Design tokens CSS:** cores, tipografia, dimensões, espaçamentos e estados.
- **CSS global:** regras e estilos partilhados.
- **Web Component `<lr-brand-header>`:** cabeçalho único, utilizável em qualquer frontend compatível com Web Components.
- **Assets SVG:** logótipos e recursos gráficos oficiais.

As aplicações não devem recriar o cabeçalho. Devem consumir o Web Component e passar apenas o nome da aplicação e as ações funcionais próprias.

## Instalação

Enquanto o pacote não estiver num registry npm, instala diretamente do GitHub:

```bash
npm install git+https://github.com/Lampas-Runners/brand.git#main
```

## Estilos

Importar uma vez no CSS principal:

```css
@import "@lampas-runners/brand";
```

## Cabeçalho comum

Importar o registo do Web Component uma vez no ponto de entrada JavaScript:

```js
import "@lampas-runners/brand/header.js";
```

Depois utilizar o mesmo elemento em qualquer aplicação:

```html
<lr-brand-header app-name="Calendar" home-href="/">
  <div slot="actions">
    <!-- Ações próprias da aplicação: login, perfil, navegação, etc. -->
  </div>
</lr-brand-header>
```

No site institucional, o nome da aplicação é `Comunidade de Corrida`. No Calendar, é `Calendar`. A estrutura, logótipo, tipografia, espaçamento e comportamento responsivo do cabeçalho são os mesmos.

## Princípios

- Não duplicar cores, fontes, logótipos, dimensões ou o cabeçalho nas aplicações.
- A identidade visual e os componentes comuns são mantidos aqui.
- Cada aplicação mantém a sua lógica funcional e injeta as ações na área `actions`.
- Não criar variantes de componentes por framework.
- As aplicações devem atualizar a dependência quando uma nova versão do design system for validada.

## Preferências de secção

Importar `@lampas-runners/brand/section-preferences.js` ou o asset estático equivalente. O elemento `lr-section-preferences` recebe a propriedade `model` com `label`, `description`, `disabled`, `busy`, `error` e `fields` (cada campo inclui `name`, `type` checkbox/radio/select, `label`, `value` e, para radio/select, `options` com label/value). Emite `preference-change` com `detail: {name,value}`; o nome `reset` solicita reposição dos defaults da aplicação. O componente não acede à rede nem persiste dados. O consumidor atualiza o model com os valores confirmados. O Shadow DOM e o Popover API isolam os estilos e o posicionamento. Para assets estáticos, copiar o ficheiro integral da revisão Brand usada.

## Menu transversal de ferramentas

O cabeçalho inclui automaticamente `lr-tools-menu`, com o catálogo de destinos públicos, ícones e estilos definidos no Brand. O destino corrente é identificado pelo domínio. As ferramentas de administração continuam no menu de perfil, com as permissões existentes. O menu público não consulta nem modifica autenticação. Os consumidores devem atualizar o pacote versionado ou copiar integralmente `components/header.js` para o asset estático correspondente.
