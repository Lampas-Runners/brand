class LampasBrandFooter extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    const homeHref = this.getAttribute("home-href") || "/";
    const year = new Date().getFullYear();
    root.innerHTML = `
      <style>
        :host { display:block; color:var(--lr-color-muted,#687484); font-family:var(--lr-font-body,"DM Sans",sans-serif); }
        *,*::before,*::after { box-sizing:border-box; }
        footer { display:grid; grid-template-columns:1fr 1fr 1fr; align-items:center; gap:16px; width:100%; padding:25px 0 30px; font-size:10px; }
        a { color:var(--lr-color-navy,#172d46); font:800 10px var(--lr-font-heading,Manrope,sans-serif); letter-spacing:1px; text-decoration:none; }
        .tagline { text-align:center; }
        .copyright { text-align:right; }
        @media(max-width:640px) {
          footer { grid-template-columns:1fr 1fr; row-gap:10px; }
          .tagline { grid-column:1/-1; grid-row:2; text-align:left; }
          .copyright { text-align:right; }
        }
      </style>
      <footer>
        <a href="${homeHref}">LAMPAS RUNNERS</a>
        <span class="tagline">Feito com paixão pela corrida.</span>
        <span class="copyright">© ${year} Lampas Runners</span>
      </footer>
    `;
  }
}

if (!customElements.get("lr-brand-footer")) {
  customElements.define("lr-brand-footer", LampasBrandFooter);
}
