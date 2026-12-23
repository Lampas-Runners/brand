// Shared public application navigation. No authentication or permission decisions here.
const brandRuntime = window.LR_RUNTIME || {};
function brandOrigin(key, fallback) {
  const value = brandRuntime[key];
  if (!value) return fallback;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.origin !== value) {
    throw new Error("Invalid Lampas Runners origin: " + key);
  }
  return value;
}
const brandWww = brandOrigin("www", "https://www.lampasrunners.pt");
const brandCalendar = brandOrigin("calendar", "https://calendar.lampasrunners.pt");
const brandRegistrations = brandOrigin("registrations", "https://registrations.lampasrunners.pt");
const brandAdmin = brandOrigin("admin", "https://admin.lampasrunners.pt");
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


const notificationOrigin = brandOrigin("notifications", "https://notifications.lampasrunners.pt");
const ticketEndpoint = brandAdmin + "/auth/profile/notifications-token";
const notificationTimeFormat = new Intl.DateTimeFormat("pt-PT", {dateStyle:"medium",timeStyle:"short",timeZone:"Europe/Lisbon"});
const notificationDestinations = new Set([brandWww, brandCalendar, brandRegistrations, brandAdmin]);

class LampasNotifications extends HTMLElement {
  constructor() {
    super();
    this.hidden = true;
    this.generation = 0;
    this.ticket = null;
    this.items = [];
    this.loadVersion = 0;
    this.view = "all";
    this.countAt = 0;
    this.attachShadow({mode:"open"}).innerHTML = `
      <style>
        :host{display:inline-flex;flex:0 0 auto;color:var(--lr-color-navy,#08294b);font:400 13px var(--lr-font-body,system-ui,sans-serif)}
        :host([hidden]),[hidden]{display:none!important}
        *{box-sizing:border-box}
        button,a{font:inherit}
        button{cursor:pointer}
        a:focus-visible,button:focus-visible{outline:2px solid #2165a4;outline-offset:3px}
        .bell{position:relative;display:grid;place-items:center;background:var(--lr-color-beige-light,#fbf8f1);border:1px solid var(--lr-color-beige-border,#d9cfbd);color:inherit;width:var(--lr-header-action-size,42px);height:var(--lr-header-action-size,42px);padding:0;border-radius:50%}
         .bell svg{width:var(--lr-header-action-icon,20px);height:var(--lr-header-action-icon,20px)}
        .badge{position:absolute;top:-3px;right:-4px;min-width:17px;height:17px;padding:0 3px;border-radius:12px;background:#2165a4;color:white;font-size:10px;font-weight:800;line-height:17px}
        .panel{position:fixed;inset:auto;margin:0;width:min(410px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;color:inherit;background:var(--lr-color-beige-light,#fbf8f1);border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:13px;box-shadow:0 14px 35px #08294b24;padding:13px 15px}
        .heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 8px}
        .heading-actions{display:flex;align-items:center;gap:6px;min-width:0}
        .heading-button{display:inline-grid;place-items:center;flex:0 0 44px;width:44px;height:44px;position:relative;padding:0;border:1px solid currentColor;border-radius:8px;color:var(--lr-color-navy-secondary,#172d46);background:var(--lr-color-beige-light,#fbf8f1)}
        .heading-button:hover:not(:disabled){background:var(--lr-color-beige,#f3eee3)}
        .heading-button:disabled{opacity:.42;cursor:default}
        @media(max-width:350px){.heading-actions{gap:4px}.heading{gap:4px}h2{font-size:15px!important}}
        .filter-trigger[aria-expanded=true]{outline:2px solid currentColor;outline-offset:1px}
        .filter-trigger[data-filtered]::after{content:"";position:absolute;inset:4px 4px auto auto;width:5px;height:5px;border-radius:50%;background:var(--lr-color-gold,#b5965a)}
        h2{margin:0;font-size:17px;font-weight:800}
        .action{border:0;background:transparent;color:inherit;text-decoration:underline;font-weight:650;padding:7px;min-height:34px}
        .filters{margin:4px 0 9px;padding:8px 10px;border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:8px;background:var(--lr-color-beige,#f3eee3)}.filter-options{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}.filter-options select{font:inherit;color:inherit;background:var(--lr-color-beige-light,#fbf8f1);border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:8px;padding:5px 8px}.filter-options label{display:flex;align-items:center;gap:5px}.remember-filter{accent-color:var(--lr-color-navy,#08294b)}
        .items{display:grid;margin:0;padding:0;list-style:none}
        li{border-top:1px solid var(--lr-color-beige-border,#d9cfbd);display:grid;grid-template-columns:minmax(0,1fr) 44px;align-items:start}
        .item{display:block;color:inherit;text-decoration:none;padding:11px 3px;overflow-wrap:anywhere}
        .item:hover{text-decoration:underline}.item span{display:block}.detail,.status{color:#576575}.status{margin:10px 0}
        .timestamp{display:block;margin-top:3px;color:var(--lr-color-muted,#576575);font-size:11px;line-height:1.25}
        .mark-one{display:grid;justify-items:end;align-items:start;width:44px;height:44px;padding:15px 3px 0 0;border:0;border-radius:8px;background:transparent;color:inherit}
        .mark-one:hover{background:#2165a410}.mark-one:disabled{opacity:.55}
        .dot{width:8px;height:8px;background:#2165a4;border-radius:50%;pointer-events:none}
        .footer{text-align:center;border-top:1px solid var(--lr-color-beige-border,#d9cfbd);margin-top:3px}
        @media(max-width:640px){.bell{width:var(--lr-header-action-size,37px);height:var(--lr-header-action-size,37px)}}
      </style>
      <button class="bell" type="button" aria-label="Notificações" aria-expanded="false" aria-controls="lr-notifications-panel">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></svg>
        <span class="badge" hidden aria-hidden="true"></span>
      </button>
      <section id="lr-notifications-panel" class="panel" popover="manual" aria-labelledby="lr-notifications-title">
        <header class="heading">
          <h2 id="lr-notifications-title">Notificações</h2>
          <div class="heading-actions">
            <button class="heading-button all" type="button" aria-label="Marcar todas como lidas" title="Marcar todas como lidas" disabled>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 12 4 4 8-8m-3 8 8-8"/></svg>
            </button>
            <button class="heading-button filter-trigger" type="button" aria-expanded="false" aria-controls="lr-notification-filters"
              aria-label="Filtros das notificações" title="Filtros">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--lr-color-beige-light,#fbf8f1)"/><circle cx="15" cy="12" r="2" fill="var(--lr-color-beige-light,#fbf8f1)"/><circle cx="9" cy="18" r="2" fill="var(--lr-color-beige-light,#fbf8f1)"/></svg>
            </button>
          </div>
        </header>
        <div id="lr-notification-filters" class="filters" hidden><div class="filter-options">
          <label>Mostrar <select class="read-filter" disabled><option value="all">Todas</option><option value="unread">Por ler</option><option value="read">Lidas</option></select></label>
        </div></div>
        <p class="status" role="status" hidden></p><ul class="items"></ul><div class="footer"><button class="action older" type="button" hidden>Ver anteriores</button></div>
      </section>`;
    const root=this.shadowRoot;
    this.bell=root.querySelector(".bell");
    this.panel=root.querySelector(".panel");
    this.badge=root.querySelector(".badge");
    this.status=root.querySelector(".status");
    this.list=root.querySelector(".items");
    this.all=root.querySelector(".all");
    this.older=root.querySelector(".older");
    this.filterTrigger=root.querySelector(".filter-trigger");
    this.filterOptions=root.querySelector(".filters");
    this.filterTrigger.addEventListener("click",()=>{
      this.filterOptions.hidden=!this.filterOptions.hidden;
      this.filterTrigger.setAttribute("aria-expanded",String(!this.filterOptions.hidden));
      this.place();
    });
    this.readFilter=root.querySelector(".read-filter");
    this.readFilter.addEventListener("change",()=>void this.saveView(this.readFilter.value));
    this.close=()=>{if(this.panel.matches(":popover-open"))this.panel.hidePopover();this.bell.setAttribute("aria-expanded","false");};
    this.bell.addEventListener("click",()=>{
      if(this.panel.matches(":popover-open")){this.close();return;}
      this.panel.showPopover();this.place();this.bell.setAttribute("aria-expanded","true");
      // A remembered bell can open a shell, never a private inbox.
      if(this.session===true)void this.load();
      else this.say("A validar sessão…");
    });
    this.panel.addEventListener("toggle",e=>{
      this.bell.setAttribute("aria-expanded",String(e.newState==="open"));
    });
    this.all.addEventListener("click",()=>void this.markAll());
    this.older.addEventListener("click",()=>void this.load(true));
    this.onFocus=()=>{if(!document.hidden){void this.refreshCount();this.place();}};
    this.onSession=e=>{
      this.generation++;this.loadVersion++;this.loading=false;
      this.ticket=null;this.countAt=0;this.countBackoff=0;this.countRetryAt=0;this.countRequest=null;this.items=[];this.next=null;
      this.unread=0;this.markingAll=false;this.savingView=false;
      this.setView("all");this.readFilter.disabled=true;this.render();
      this.session=e.detail?.authenticated===true;
      this.quickCount=this.session&&this.hasAttribute("eager-notifications")&&Array.isArray(e.detail?.roles)&&
        e.detail.roles.some(role=>role==="lr-member"||role==="lr-admin");
      this.badge.hidden=true;
      if(!this.session)this.clearBell();
      else {
        const open=this.panel.matches(":popover-open");
        if(this.quickCount){
          // Show only the panel shell before the backend authorizes inbox access.
          this.hidden=false;this.bell.disabled=false;
          this.bell.setAttribute("aria-label","Notificações");
        }else if(!this.hasAttribute("resume-session-ui"))this.hidden=true;
        if(open)void this.load();
        void this.refreshCount();
      }
    };
    this.onResize=()=>this.place();
    this.onOutside=e=>{
      if(this.panel.matches(":popover-open")&&!e.composedPath().includes(this))this.close();
    };
    this.onEscape=e=>{
      if(e.key!=="Escape"||!this.panel.matches(":popover-open"))return;
      e.preventDefault();this.close();this.bell.focus();
    };
  }
  connectedCallback(){
    if(this.hasAttribute("resume-session-ui")){
      try{this.hidden=Number(sessionStorage.getItem("lr_notification_bell_seen"))<=Date.now();}catch{}
      this.bell.disabled=this.hidden;
    }
    window.addEventListener("focus",this.onFocus);
    window.addEventListener("resize",this.onResize);
    document.addEventListener("visibilitychange",this.onFocus);
    document.addEventListener("pointerdown",this.onOutside,true);
    document.addEventListener("keydown",this.onEscape);
    window.addEventListener("lr-profile-session-changed",this.onSession);
    this.timer=window.setInterval(this.onFocus,this.hasAttribute("eager-notifications")?8000:60000);
    this.onFocus();
  }
  disconnectedCallback(){
    window.removeEventListener("focus",this.onFocus);
    window.removeEventListener("resize",this.onResize);
    document.removeEventListener("visibilitychange",this.onFocus);
    document.removeEventListener("pointerdown",this.onOutside,true);
    document.removeEventListener("keydown",this.onEscape);
    window.removeEventListener("lr-profile-session-changed",this.onSession);
    clearInterval(this.timer);
    this.generation++;
  }
  place(){
    if(!this.panel.matches(":popover-open"))return;
    const r=this.bell.getBoundingClientRect();
    const w=this.panel.getBoundingClientRect().width;
    this.panel.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+"px";
    this.panel.style.top=Math.max(8,r.bottom+8)+"px";
    this.panel.style.maxHeight="calc(100dvh - "+Math.max(16,r.bottom+16)+"px)";
  }
  clearBell(){
    this.ticket=null;this.hidden=true;this.badge.hidden=true;this.unread=0;this.syncAllButton();this.close();
    if(this.hasAttribute("resume-session-ui")){
      this.bell.disabled=true;
      try{sessionStorage.removeItem("lr_notification_bell_seen");}catch{}
    }
  }
  async getTicket(generation){
    if(this.session!==true||generation!==this.generation)throw Error("Session unavailable");
    if(this.ticket?.until>Date.now())return this.ticket.value;
    if(this.ticketRequest?.generation===generation)return this.ticketRequest.promise;
    const pending={generation,promise:this.issueTicket(generation)};
    this.ticketRequest=pending;
    try{return await pending.promise;}
    finally{if(this.ticketRequest===pending)this.ticketRequest=null;}
  }
  async issueTicket(generation){
    const r=await fetch(ticketEndpoint,{method:"POST",body:new URLSearchParams({request:"token"}),
      credentials:"include",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
    if(generation!==this.generation)throw Error("Session unavailable");
    if(r.status===401||r.status===403)this.clearBell();
    if(!r.ok)throw Error("Session unavailable");
    const {token,expires_in:ttl}=await r.json();
    if(typeof token!=="string"||!Number.isFinite(ttl)||generation!==this.generation)throw Error("Invalid session");
    this.ticket={value:token,until:Date.now()+Math.max(0,ttl-10)*1000};
    if(this.hasAttribute("resume-session-ui")&&this.session===true){
      // The authorized session is ready; the unread badge can load independently.
      this.hidden=false;this.bell.disabled=false;
    }
    return token;
  }
  async request(path,body,timeout=6000){
    const generation=this.generation;
    const token=await this.getTicket(generation);
    if(generation!==this.generation||this.session!==true)throw Error("Session changed");
    const headers={Authorization:"Bearer "+token};
    if(body)headers["Content-Type"]="application/json";
    const r=await fetch(notificationOrigin+path,{method:body?"POST":"GET",headers,
      body:body?JSON.stringify(body):undefined,credentials:"omit",cache:"no-store",
      keepalive:Boolean(body),redirect:"error",signal:AbortSignal.timeout(timeout)});
    if(generation!==this.generation)throw Error("Session changed");
    if(r.status===401||r.status===403)this.clearBell();
    if(!r.ok)throw Error("Notifications unavailable");
    return r.json();
  }
  async refreshCount(force=false){
    const eager=this.hasAttribute("eager-notifications"),now=Date.now();
    if(this.session===false||(this.hasAttribute("resume-session-ui")&&this.session!==true))return;
    if(eager&&this.countRequest){
      if(force)this.countRequest.refresh=true;
      return;
    }
    const interval=eager?(this.quickCount?6500:60000):15000;
    if(!force&&(now-this.countAt<interval||eager&&now<(this.countRetryAt||0)))return;
    this.countAt=now;
    const pending=eager?{generation:this.generation,refresh:false}:null;
    if(pending)this.countRequest=pending;
    try{
      const data=await this.request("/v1/unread");
      if(pending?.invalidated)return;
      const count=Math.max(0,Number(data.unread)||0);
      const newUnread=count>(this.unread??0);
      this.unread=count;this.badge.hidden=!count;this.syncAllButton();
      this.badge.textContent=count>99?"99+":String(count);
      this.bell.setAttribute("aria-label",count?"Notificações: "+count+" por ler":"Notificações");
      this.hidden=false;this.bell.disabled=false;
      if(newUnread)window.dispatchEvent(new Event("lr-notifications-new-unread"));
      if(this.hasAttribute("resume-session-ui")){
        try{sessionStorage.setItem("lr_notification_bell_seen",String(Date.now()+1800000));}catch{}
      }
      if(eager){this.countBackoff=0;this.countRetryAt=0;}
    }catch{
      // Do not turn a transient service failure into a logout or a busy retry loop.
      if(pending&&pending.generation===this.generation){
        this.countBackoff=Math.min(60000,Math.max(16000,(this.countBackoff||0)*2));
        this.countRetryAt=Date.now()+this.countBackoff;
      }
    }finally{
      if(pending&&this.countRequest===pending){
        this.countRequest=null;
        if(pending.refresh&&pending.generation===this.generation&&!this.countRetryAt&&!document.hidden)void this.refreshCount(true);
      }
    }
  }
  say(value){this.status.textContent=value;this.status.hidden=!value;}
  setView(view){
    this.view=view;
    this.readFilter.value=view;
    this.filterTrigger.toggleAttribute("data-filtered",view!=="all");
  }
  async saveView(view){
    if(this.session!==true||this.savingView||!["all","unread","read"].includes(view)||view===this.view)return;
    const generation=this.generation;
    this.savingView=true;this.readFilter.disabled=true;
    this.say("A guardar o filtro…");
    try{
      const data=await this.request("/v1/preferences",{status:view});
      if(generation!==this.generation)return;
      if(data.status!==view)throw Error("Filter not saved");
      this.setView(view);
      this.loadVersion++;this.loading=false;this.items=[];this.next=null;this.render();
      await this.load();
    }catch{
      if(generation===this.generation){
        this.setView(this.view);
        this.say("Não foi possível guardar o filtro na conta.");
      }
    }finally{
      if(generation===this.generation){this.savingView=false;this.readFilter.disabled=false;}
    }
  }
  async load(older=false){
    if(this.session!==true){this.say("A validar sessão…");return;}
    if(this.loading||(older&&!this.next))return;
    this.loading=true;this.older.disabled=true;
    const generation=this.generation,version=++this.loadVersion,view=this.view;
    const current=()=>generation===this.generation&&version===this.loadVersion;
    if(!older)this.say("A carregar…");
    try{
      const query=new URLSearchParams({limit:"10"});
      if(older){query.set("before",String(this.next));query.set("status",view);}
      const page=await this.request("/v1/inbox?"+query);
      if(!current())return;
      if(older&&page.status!==view){
        this.say("O filtro está temporariamente indisponível.");return;
      }
      if(!older)this.setView(["all","unread","read"].includes(page.status)?page.status:"all");
      if(!this.savingView)this.readFilter.disabled=false;
      this.items=older?[...this.items,...page.items]:page.items;
      this.next=page.next;
      const empty={all:"Ainda não tens notificações.",unread:"Não tens notificações por ler.",read:"Ainda não tens notificações lidas."};
      this.render();this.say(this.items.length?"":empty[this.view]);
      this.place();void this.refreshCount(!older&&this.hasAttribute("eager-notifications"));
    }catch{if(current())this.say("Não foi possível carregar as notificações.");}
    finally{if(current()){this.loading=false;this.older.disabled=false;}}
  }
  syncAllButton(){this.all.disabled=this.markingAll||!(this.unread>0);}
  async markAll(){
    if(this.all.disabled)return;
    const generation=this.generation, hadFocus=this.shadowRoot.activeElement===this.all;
    this.markingAll=true;this.syncAllButton();
    try{
      await this.request("/v1/read-all",{});
      if(generation!==this.generation)return;
      if(this.countRequest)this.countRequest.invalidated=true;
      this.unread=0;this.badge.hidden=true;this.bell.setAttribute("aria-label","Notificações");
      // Supersede any fetch started before the whole inbox was marked.
      this.loadVersion++;this.loading=false;
      await this.load();
    }catch{if(generation===this.generation)this.say("Não foi possível marcar os avisos como lidos.");}
    finally{
      if(generation===this.generation){
        this.markingAll=false;this.syncAllButton();
        if(hadFocus&&this.all.disabled&&this.panel.matches(":popover-open"))this.bell.focus();
      }
    }
  }
  async mark(id,through=false,timeout=6000){await this.request("/v1/read",{id,through},timeout);}
  async markOne(item,button,link){
    if(button.disabled||item.read_at)return;
    const generation=this.generation;
    const hadFocus=this.shadowRoot.activeElement===button;
    button.disabled=true;
    try{
      await this.mark(item.id);
      if(generation!==this.generation)return;
      const index=this.items.findIndex(entry=>entry.id===item.id);
      if(index!==-1){
        if(this.view==="unread"){
          this.items=this.items.filter(entry=>entry.id!==item.id);
          this.render();
          if(!this.items.length)this.say("Não tens notificações por ler.");
          if(hadFocus)(this.list.querySelectorAll(".item")[Math.min(index,this.items.length-1)]||(!this.older.hidden&&this.older)||this.bell).focus();
        }else{
          this.items[index].read_at=new Date().toISOString();
          item.read_at=this.items[index].read_at;
          button.remove();
          link.removeAttribute("aria-label");
          if(hadFocus)link.focus();
        }
      }
      if(this.countRequest)this.countRequest.invalidated=true;
      void this.refreshCount(true);
    }catch{
      if(generation===this.generation){button.disabled=false;this.say("Não foi possível marcar esta notificação como lida.");if(hadFocus)button.focus();}
    }
  }
  render(){
    this.list.replaceChildren();
    this.syncAllButton();
    this.older.hidden=!this.next;
    for(const item of this.items){
      let url;
      try{url=new URL(item.href);if(!notificationDestinations.has(url.origin)||url.username||url.password)continue;}
      catch{continue;}
      const row=document.createElement("li"), link=document.createElement("a");
      link.className="item";link.href=url.href;
      const text=document.createElement("span"),title=document.createElement("strong"),detail=document.createElement("span");
      title.textContent=item.title;detail.className="detail";detail.textContent=item.detail;
      text.append(title,detail);
      const occurredAt=typeof item.occurred_at==="string"?new Date(item.occurred_at):null;
      let timestamp="";
      if(occurredAt&&Number.isFinite(occurredAt.getTime())){
        const time=document.createElement("time");
        time.className="timestamp";
        time.dateTime=occurredAt.toISOString();
        timestamp=notificationTimeFormat.format(occurredAt);
        time.textContent=timestamp;
        text.append(time);
      }
      link.append(text);
      row.append(link);
      let markButton=null;
      if(!item.read_at){
        link.setAttribute("aria-label",item.title+": "+item.detail+(timestamp?", "+timestamp:"")+" (não lida)");
        const button=document.createElement("button"),dot=document.createElement("span");
        button.className="mark-one";button.type="button";button.title="Marcar como lida";
        button.setAttribute("aria-label","Marcar como lida: "+item.title+". "+item.detail);
        dot.className="dot";dot.setAttribute("aria-hidden","true");
        button.append(dot);row.append(button);markButton=button;
        button.addEventListener("click",()=>void this.markOne(item,button,link));
      }
      const markOpened=()=>markButton&&!item.read_at?this.markOne(item,markButton,link):null;
      link.addEventListener("click",async e=>{
        if(e.defaultPrevented)return;
        const marking=markOpened();
        if(!marking||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        let timer;
        // Allow the read request to finish first without stranding the link.
        // Our write request uses keepalive if navigation wins the race.
        try{await Promise.race([marking,new Promise(resolve=>{timer=setTimeout(resolve,1000);})]);}
        finally{clearTimeout(timer);location.assign(url.href);}
      });
      link.addEventListener("auxclick",e=>{
        if(e.button===1&&!e.defaultPrevented)void markOpened();
      });
      this.list.append(row);
    }
  }
}
if(!customElements.get("lr-notifications"))customElements.define("lr-notifications",LampasNotifications);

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
