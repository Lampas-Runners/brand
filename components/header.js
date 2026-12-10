import logoUrl from "../assets/lampas-runners-logo.svg";

class LampasBrandHeader extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    const appName = this.getAttribute("app-name") || "";
    const homeHref = this.getAttribute("home-href") || "/";
    root.innerHTML = `
      <style>
        :host { display:block; color:var(--lr-color-text,#172d46); font-family:var(--lr-font-body,"DM Sans",sans-serif); }
        *,*::before,*::after { box-sizing:border-box; }
        header { min-height:var(--lr-header-height,76px); display:flex; align-items:center; justify-content:space-between; gap:20px; border-bottom:1px solid var(--lr-color-beige-border,#d9cfbd); }
        a { display:inline-flex; align-items:center; gap:10px; min-width:0; color:var(--lr-color-navy,#172d46); text-decoration:none; white-space:nowrap; }
        img { display:block; width:43px; height:36px; object-fit:contain; flex:0 0 auto; }
        .name { font-family:var(--lr-font-heading,Manrope,sans-serif); font-size:15px; font-weight:800; letter-spacing:0; }
        .divider { color:var(--lr-color-beige-border,#d9cfbd); font-size:19px; }
        .app { color:var(--lr-color-gold,#b5965a); font-family:var(--lr-font-heading,Manrope,sans-serif); font-size:12px; font-weight:700; letter-spacing:.6px; }
        .actions { display:flex; align-items:center; justify-content:flex-end; gap:12px; min-width:0; }
        ::slotted([slot="actions"]) { display:flex; align-items:center; justify-content:flex-end; gap:12px; }
        @media(max-width:640px) {
          header { gap:8px; }
          a { gap:6px; }
          img { width:34px; height:32px; }
          .name { font-size:12px; }
          .app { font-size:10px; }
          .actions { gap:6px; }
        }
      </style>
      <header>
        <a href="${homeHref}" aria-label="Lampas Runners — início">
          <img src="${logoUrl}" alt="" />
          <span class="name">Lampas Runners</span>
          <span class="divider" aria-hidden="true">|</span>
          <span class="app">${appName}</span>
        </a>
        <div class="actions"><slot name="actions"></slot></div>
      </header>
    `;
  }
}

if (!customElements.get("lr-brand-header")) {
  customElements.define("lr-brand-header", LampasBrandHeader);
}
