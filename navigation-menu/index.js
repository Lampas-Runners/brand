import { brandWww, brandCalendar, brandRegistrations } from "../runtime/origins.js";
const toolCatalog = Object.freeze([
  {name:"Comunidade de Corrida",host:new URL(brandWww).hostname,href:brandWww+"/",icon:'<path d="M3 11 12 3l9 8v10H3zM9 21v-7h6v7"/>'},
  {name:"Calendário",host:new URL(brandCalendar).hostname,href:brandCalendar+"/",icon:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M8 14h2M14 14h2M8 17h2"/>'},
  {name:"Dashboard de Inscrições",host:new URL(brandRegistrations).hostname,href:brandRegistrations+"/",icon:'<path d="M3 3v18h18M7 16l5-6 4 3 5-7M16 6h5v5"/>'}
]);
class LampasToolsMenu extends HTMLElement {
  constructor(){
    super();
    const root=this.attachShadow({mode:"open"});
    root.innerHTML=`
      <style>
        :host{display:inline-flex;flex:0 0 auto;font:400 13px var(--lr-font-body,"DM Sans",sans-serif);color:var(--lr-color-navy,#08294b)}
        *,*::before,*::after{box-sizing:border-box}
        button{font:inherit;cursor:pointer}
        .trigger{display:grid;place-items:center;width:var(--lr-header-action-size,42px);height:var(--lr-header-action-size,42px);background:var(--lr-color-beige-light,#fbf8f1);border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:50%;color:inherit;padding:0}
        .trigger:hover,.trigger[aria-expanded=true]{border-color:var(--lr-color-navy,#08294b);background:var(--lr-color-beige,#f3eee3)}
        button:focus-visible,a:focus-visible{outline:2px solid var(--lr-color-gold,#b5965a);outline-offset:3px}
        .panel{position:fixed;inset:auto;margin:0;width:min(292px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;padding:12px;border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:12px;background:var(--lr-color-beige-light,#fbf8f1);color:inherit;box-shadow:0 12px 30px #08294b26}
        strong{display:block;font-size:14px;padding:3px 4px 10px}
        nav{display:grid;gap:4px}
        a{display:flex;align-items:center;gap:10px;padding:10px 8px;border-radius:8px;color:inherit;text-decoration:none;font-weight:650;min-width:0}
        a:hover,a[aria-current=page]{background:var(--lr-color-beige,#f3eee3)}
        a[aria-current=page]{box-shadow:inset 2px 0 var(--lr-color-gold,#b5965a)}
        .icon{width:20px;height:20px;flex-shrink:0}
        .arrow{margin-left:auto;color:var(--lr-color-muted,#687484)}
        .trigger svg{width:var(--lr-header-action-icon,20px);height:var(--lr-header-action-icon,20px)}
        @media(max-width:700px){.trigger{width:var(--lr-header-action-size,36px);height:var(--lr-header-action-size,36px)}}
      </style>
      <button class="trigger" type="button" aria-label="Ferramentas Lampas Runners" title="Ferramentas" aria-expanded="false" aria-controls="tools-panel"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></button>
      <div class="panel" id="tools-panel" popover="manual"><strong>Ferramentas</strong><nav aria-label="Ferramentas Lampas Runners"></nav></div>`;
    this.trigger=root.querySelector(".trigger");this.panel=root.querySelector(".panel");
    const nav=root.querySelector("nav");
    for(const tool of toolCatalog){
      const link=document.createElement("a");link.href=tool.href;
      link.innerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+tool.icon+'</svg>';
      const label=document.createElement("span");label.textContent=tool.name;link.append(label);
      const arrow=document.createElement("span");arrow.className="arrow";arrow.setAttribute("aria-hidden","true");arrow.textContent="→";link.append(arrow);
      if(location.hostname===tool.host||(tool.host==="www.lampasrunners.pt"&&location.hostname==="lampasrunners.pt"))link.setAttribute("aria-current","page");
      nav.append(link);
    }
    this.position=()=>{if(!this.opened)return;const r=this.trigger.getBoundingClientRect(),p=this.panel.getBoundingClientRect();this.panel.style.left=Math.max(8,Math.min(r.right-p.width,innerWidth-p.width-8))+"px";this.panel.style.top=(r.bottom+8+p.height<=innerHeight-8?r.bottom+8:Math.max(8,r.top-p.height-8))+"px";};
    this.outside=e=>{if(!e.composedPath().includes(this))this.close();};
    this.escape=e=>{if(e.key==="Escape"&&this.opened){e.preventDefault();this.close(true);}};
    this.trigger.addEventListener("click",()=>this.opened?this.close():this.open());
    nav.addEventListener("click",e=>{if(e.target.closest("a"))this.close();});
  }
  open(){if(this.opened)return;this.panel.showPopover();this.opened=true;this.trigger.setAttribute("aria-expanded","true");this.position();document.addEventListener("pointerdown",this.outside,true);document.addEventListener("keydown",this.escape);window.addEventListener("resize",this.position);window.addEventListener("scroll",this.position,true);}
  close(focus=false){if(!this.opened)return;this.opened=false;if(this.panel.matches(":popover-open"))this.panel.hidePopover();this.trigger.setAttribute("aria-expanded","false");document.removeEventListener("pointerdown",this.outside,true);document.removeEventListener("keydown",this.escape);window.removeEventListener("resize",this.position);window.removeEventListener("scroll",this.position,true);if(focus)this.trigger.focus();}
  disconnectedCallback(){this.close();}
}
if(!customElements.get("lr-tools-menu"))customElements.define("lr-tools-menu",LampasToolsMenu);


