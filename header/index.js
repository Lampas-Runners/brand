import "../navigation-menu/index.js";
import "../notifications/index.js";
import { brandWww } from "../runtime/origins.js";
class LampasBrandHeader extends HTMLElement {
  static observedAttributes = ["app-name"];

  attributeChangedCallback() {
    if (this.shadowRoot) this.updateAppLabel();
  }

  updateAppLabel() {
    const link = this.shadowRoot.querySelector(".app-link");
    const name = this.getAttribute("app-name") || "";
    link.setAttribute("aria-label", `${name} — início`);
    const match = name.trim().match(/^(Comunidade\s+de)\s+(Corrida)$/i);
    this.shadowRoot.querySelector(".identity").classList.toggle("community", Boolean(match));
    if (!match) {
      link.textContent = name;
      return;
    }
    const first = document.createElement("span");
    const second = document.createElement("span");
    first.textContent = match[1];
    second.textContent = match[2];
    link.replaceChildren(first, " ", second);
  }

  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    const previewLogo = document.querySelector('meta[name="lr-preview-logo"]')?.getAttribute("content");
    const rootHref = this.getAttribute("root-href") || brandWww + "/";
    const homeHref = this.getAttribute("home-href") || "/";
    const result = new URLSearchParams(location.search);
    if(result.has("lr_profile_result")||result.has("logged_out")){
      try{sessionStorage.removeItem("lr_profile_initial");sessionStorage.removeItem("lr_notification_bell_seen");}catch{}
    }
    root.innerHTML = `
      <style>
        :host { display:block; position:sticky; inset-block-start:0; z-index:4; background:var(--lr-color-beige,#f3eee3); color:var(--lr-color-text,#172d46); font-family:var(--lr-font-body,"DM Sans",sans-serif); }
        *,*::before,*::after { box-sizing:border-box; }
        header { min-height:var(--lr-header-height,76px); display:flex; align-items:center; justify-content:space-between; gap:20px; border-bottom:1px solid var(--lr-color-beige-border,#d9cfbd); width:100%; }
        .brand,.app-link { display:inline-flex; align-items:center; gap:10px; min-width:0; color:var(--lr-color-navy,#172d46); text-decoration:none; white-space:nowrap; }
        .brand { flex:0 0 auto; }
        .logo { display:block; width:43px; height:36px; flex:0 0 auto; overflow:visible; }
        .name { font-family:var(--lr-font-heading,Manrope,sans-serif); font-size:15px; font-weight:800; letter-spacing:0; }
        .divider { color:var(--lr-color-beige-border,#d9cfbd); font-size:19px; }
        .app-link { gap:0 .25em; color:var(--lr-color-gold,#b5965a); font-family:var(--lr-font-heading,Manrope,sans-serif); font-size:12px; font-weight:700; letter-spacing:.6px; }
        .app-link:hover { color:var(--lr-color-navy,#172d46); }
        .actions { display:flex; align-items:center; justify-content:flex-end; gap:12px; min-width:0; }
        ::slotted([slot="actions"]) { display:flex; align-items:center; justify-content:flex-end; gap:12px; }
        @media(max-width:700px) {
          header { gap:8px; flex-wrap:wrap; }
          .brand { gap:6px; }
          .logo { width:34px; height:32px; }
          .name { font-size:12px; }
          .app-link { font-size:10px; }
          .community { margin-inline-end:4px; }
          .community .app-link { flex:0 0 auto; flex-direction:column; align-items:flex-start; }
          .community .brand { flex-shrink:1; min-width:min-content; white-space:normal; }
          .actions { gap:6px; flex-shrink:0; }
        }
      </style>
      <header>
        <div class="identity">
          <a class="brand" href="${rootHref}" aria-label="Lampas Runners — site principal">
            ${/^\/(?:static\/)?_lr-preview\/logo\.svg$/.test(previewLogo || "") ? `<img class="logo" src="${previewLogo}" alt="Lampas Runners · preview">` : `<svg class="logo" viewBox="0 0 650 475" role="img" aria-label="Lampas Runners" xmlns="http://www.w3.org/2000/svg"><path fill="#08294b" fill-rule="evenodd" d="M26,445 L26,449 L460,449 L461,446 L449,425 L427,382 L423,378 L152,378 L147,377 L145,375 L145,372 L248,169 L250,167 L285,98 L291,93 L498,93 L511,97 L526,107 L535,118 L540,128 L542,135 L543,150 L540,164 L530,182 L519,194 L510,201 L497,208 L481,212 L301,212 L297,215 L292,226 L290,228 L280,249 L278,251 L256,295 L254,297 L241,323 L241,326 L242,327 L319,327 L323,324 L323,322 L344,281 L348,278 L372,278 L373,277 L420,277 L421,278 L428,278 L429,277 L444,277 L449,279 L452,282 L506,383 L526,418 L540,446 L544,449 L625,449 L626,445 L528,269 L528,267 L531,263 L533,263 L549,255 L571,239 L585,225 L601,203 L612,179 L617,158 L616,125 L611,107 L600,84 L590,70 L578,58 L563,47 L543,37 L517,30 L511,30 L510,29 L243,29 L238,33 L238,35 L227,57 L225,59 L210,90 L194,119 L181,146 L179,148 L166,175 L164,177 L149,208 L147,210 L134,237 L132,239 L106,291 L92,316 L91,320 L89,322Z"/></svg>`}
            <span class="name">Lampas Runners</span>
          </a>
          <span class="divider" aria-hidden="true">|</span>
          <a class="app-link" href="${homeHref}"></a>
        </div>
        <div class="actions">${this.hasAttribute("hide-tools")?"":"<lr-tools-menu></lr-tools-menu>"}<lr-notifications ${this.hasAttribute("resume-session-ui")?"resume-session-ui":""} ${this.hasAttribute("eager-notifications")?"eager-notifications":""}></lr-notifications><slot name="actions"></slot></div>
      </header>
      <style>
        .identity { display:flex; align-items:center; gap:12px; min-width:0; }
        @media(max-width:700px) { .identity { gap:10px; } }
        @media(max-width:380px) {
          header,.brand { gap:4px; }
          .identity { gap:7px; }
          .logo { width:30px; height:28px; }
        }

        header { --lr-header-action-size:36px; --lr-header-action-icon:17px; }
        .actions { margin-inline-start:auto; }
        @media(max-width:700px) {
          header { flex-wrap:nowrap; padding-block:8px; }
          .actions { gap:5px; }
          ::slotted([slot="actions"]) { gap:5px; }
          .logo { width:38px; height:36px; }
          .name { font-size:14px; }
          .app-link { font-size:12px; }
        }
        @media(max-width:490px) {
          header { --lr-header-action-size:34px; --lr-header-action-icon:16px; }
          .identity { position:relative; display:grid; grid-template-columns:minmax(0,1fr); gap:1px; align-content:center; min-height:36px; --lr-mark-gutter:44px; }
          .identity .divider { display:none; }
          .identity .app-link { display:block; white-space:normal; padding-inline-start:var(--lr-mark-gutter); line-height:1.2; }
          .identity .brand { display:block; padding-inline-start:var(--lr-mark-gutter); white-space:normal; }
          .identity .logo { position:absolute; inset-inline-start:0; top:50%; transform:translateY(-50%); }
          .identity .name { display:block; line-height:1.15; }
        }
      </style>
    `;
    this.updateAppLabel();
  }
}

if (!customElements.get("lr-brand-header")) {
  customElements.define("lr-brand-header", LampasBrandHeader);
}

