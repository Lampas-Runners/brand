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
npm install git+https://github.com/Lampas-Runners/share.git#main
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

## Layout e hero de dashboards

A página usa `lr-page` no body e `lr-container` para alinhar cabeçalho, conteúdo e rodapé. O hero de dashboard (Calendar como referência) é um componente CSS sem dependência de framework:

```html
<section class="lr-page-hero">
  <div>
    <p class="lr-eyebrow">DASHBOARD DE INSCRIÇÕES</p>
    <h1>Provas e <span class="lr-accent">inscrições.</span></h1>
    <p class="lr-intro-copy">Acompanhamento de inscrições · Lap2Go e Trilho Perdido.</p>
  </div>
</section>
```

Usar `lr-dashboard-content` para separar a área funcional do hero e `lr-surface` para painéis comuns. `lr-dashboard` é o adaptador de tema para os dashboards HTML existentes; os estilos de domínio e estados específicos permanecem na aplicação. O WWW mantém o seu hero institucional e usa a mesma fundação de página, tokens e contentor. Para distribuição estática, copiar `styles/brand.css` e `styles/tokens.css` integralmente da mesma revisão.

**Distribuição:** manter `@import "./tokens.css"` sem parâmetros de versão, para que Vite/Astro incorporem os tokens no CSS final. A versão é controlada pelo pacote e pelo hash do asset compilado.

### Menu de perfil

`profile-menu/index.js` é a fonte do menu comum; `components/profile.js` é gerado para compatibilidade. Serve o asset a partir do próprio build da app, fixando a revisão Brand; não carregar JavaScript do WWW noutros domínios em tempo de execução. O Brand não autoriza operações: consome o estado de sessão fornecido pelo serviço de perfis. O WWW conserva o seu adaptador local de autenticação, `LR_WWW_PROFILE_ADAPTER`, com as funções `begin(silent)` e `notice(result)`. Em UAT, os links de membro usam a página de apresentação e o calendário com «Os meus eventos».

## Organização da biblioteca partilhada

| Pasta | Conteúdo |
|---|---|
| `brand/` | CSS, tokens, imagens e material de preview |
| `header/`, `footer/` | Cabeçalho e rodapé com entradas independentes |
| `profile-menu/`, `navigation-menu/` | Menu de conta e navegação entre aplicações |
| `notifications/`, `preferences/` | Sino e preferências |
| `runtime/` | Configuração partilhada de origens |

Exemplo: `import "@lampas-runners/brand/header";`, `import "@lampas-runners/brand/footer";` e `import "@lampas-runners/brand/profile-menu";`. São módulos do build de cada aplicação, não uma aplicação servida pelo WWW.

Os caminhos antigos (`components/`, `styles/`, `assets/`, `preview/`, `scripts/preview-brand.mjs`) e os exports antigos ficam disponíveis. O ficheiro histórico `components/header.js` continua a juntar cabeçalho, rodapé, navegação e sino. Edita as fontes acima e corre `npm run compat:generate`; `npm run compat:check` confirma que as cópias de compatibilidade correspondem byte a byte. O nome do repositório, o pacote npm e os URLs já usados pelas aplicações não mudam nesta fase.
