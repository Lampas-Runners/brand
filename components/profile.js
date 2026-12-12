/* Lampas Runners shared account menu. Authorization remains server-side in each application. */
const LR_PROFILE = "https://calendar.lampasrunners.pt/api/v1/auth/profile";
const LR_CALENDAR = "https://calendar.lampasrunners.pt";
const LR_ROLES = {
  "lr-member": "Membro LR",
  "calendar-admin": "Admin Calendário",
  "registrations-admin": "Admin Registrations",
  "lr-admin": "Admin LR",
};
const LR_GOOGLE_ICON = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5.1h6.5c3.9-3.6 6.1-8.8 6.1-14.8z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9L31 34c-1.8 1.2-4.2 1.9-7 1.9-5.3 0-9.8-3.6-11.4-8.4H5.9v5.3C9.2 39.4 16.1 44 24 44z"/><path fill="#FBBC05" d="M12.6 27.5c-.4-1.2-.6-2.4-.6-3.5s.2-2.4.6-3.5v-5.3H5.9C4.7 17.8 4 20.8 4 24s.7 6.2 1.9 8.8l6.7-5.3z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4 16.1 4 9.2 8.6 5.9 15.2l6.7 5.3c1.6-4.8 6.1-8.4 11.4-8.4z"/></svg>';
class LampasProfileMenu extends HTMLElement {
  static get observedAttributes(){return ["app-settings"]}
  attributeChangedCallback(name,previous,current){if(previous!==current&&this.menu&&this.profile)this.render()}
  connectedCallback() {
    if (this.shadowRoot) return;
    this.profile = null;
    this.busy = false;
    this.root = this.attachShadow({mode:"open"});
    this.root.innerHTML = '<style>:host{display:inline-flex;position:relative;flex:0 0 auto;color:var(--lr-color-navy,#08294b);font-family:var(--lr-font-body,system-ui,sans-serif);z-index:100}*,*::before,*::after{box-sizing:border-box}button,a{font:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid #b5965a;outline-offset:3px}.avatar{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:1px solid #d9cfbd;background:#fff;color:#08294b;font-weight:800;font-size:16px;box-shadow:none;padding:0}.avatar.signed-in{background:#08294b;color:#fff;border-color:#08294b}.menu{position:absolute;top:calc(100% + 10px);right:0;width:min(290px,calc(100vw - 32px));padding:15px;background:#faf7ef;border:1px solid #d9cfbd;border-radius:13px;box-shadow:0 14px 35px #08294b24;text-align:left;white-space:normal;z-index:120}.menu[hidden]{display:none}.name{display:block;font-weight:800;font-size:15px;overflow-wrap:anywhere}.email{display:block;font-size:12px;color:#687484;overflow-wrap:anywhere;margin:3px 0 10px}.caption{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#687484;margin:12px 0 6px}.roles{display:flex;flex-wrap:wrap;gap:5px}.role{font-size:11px;font-weight:650;padding:4px 8px;border-radius:99px;background:#ebe4d4;color:#08294b}.links{display:grid;gap:2px}.links a,.logout,.app-settings,.profile-edit-toggle{display:block;text-decoration:none;text-align:left;color:#08294b;font-weight:650;font-size:13px;padding:8px 0;border:0;background:transparent;width:100%}.role.inherited{background:transparent;border:1px dashed #b6a98e;color:#526477}.links a{border-radius:8px;padding:8px 10px}.links a.active{background:#08294b;color:#fff}.links a.active:hover{text-decoration:none}.links a:hover,.logout:hover,.app-settings:hover{text-decoration:underline}.profile-edit-toggle{font-size:12px;padding:5px 0;color:#526477}.profile-edit{display:grid;gap:8px;margin:6px 0 12px}.profile-edit[hidden]{display:none}.profile-edit label{font-size:12px;font-weight:650}.profile-edit input{width:100%;font:inherit;font-size:14px;padding:8px;border:1px solid #d9cfbd;border-radius:6px;background:#fff;color:#08294b}.profile-edit-actions{display:flex;gap:8px;flex-wrap:wrap}.profile-edit-actions button{font-size:12px;border:1px solid #08294b;border-radius:6px;padding:7px 10px;color:#08294b;background:transparent}.profile-edit-actions button[type=submit]{background:#08294b;color:#fff}.profile-edit-status{font-size:12px;color:#993a28}.logout{border-top:1px solid #d9cfbd;margin-top:8px;padding-top:12px}@media(max-width:640px){.avatar{width:37px;height:37px}.menu{right:0}}</style><button class="avatar" type="button" aria-label="Iniciar sessão com Google" aria-expanded="false">'+LR_GOOGLE_ICON+'</button><div class="menu" hidden></div>';
    this.button=this.root.querySelector("button");
    this.menu=this.root.querySelector(".menu");
    this.onOutside=e=>{if(!e.composedPath().includes(this))this.close()};
    this.onKey=e=>{if(e.key==="Escape"){this.close();this.button.focus()}};
    this.onRefresh=()=>this.refresh();
    this.button.addEventListener("click",()=>{if(!this.profile){this.login(false);return}this.menu.hidden=!this.menu.hidden;this.button.setAttribute("aria-expanded",String(!this.menu.hidden))});
    document.addEventListener("pointerdown",this.onOutside);
    document.addEventListener("keydown",this.onKey);
    window.addEventListener("focus",this.onRefresh);
    document.addEventListener("visibilitychange",this.onRefresh);
    window.addEventListener("lr-profile-refresh",this.onRefresh);
    this.timer=window.setInterval(this.onRefresh,30000);
    const url=new URL(location.href);
    const result=url.searchParams.get("lr_profile_result");
    if(result){url.searchParams.delete("lr_profile_result");history.replaceState(history.state,"",url.href)}
    this.skipSilent=Boolean(result)||url.searchParams.has("logged_out")||url.searchParams.has("sso_checked")||url.searchParams.has("auth_error");
    void this.refresh(true);
  }
  disconnectedCallback(){
    document.removeEventListener("pointerdown",this.onOutside);
    document.removeEventListener("keydown",this.onKey);
    window.removeEventListener("focus",this.onRefresh);
    document.removeEventListener("visibilitychange",this.onRefresh);
    window.removeEventListener("lr-profile-refresh",this.onRefresh);
    clearInterval(this.timer);
  }
  close(){this.menu.hidden=true;this.button.setAttribute("aria-expanded","false")}
  login(silent){
    const target=new URL("/",LR_CALENDAR);
    target.searchParams.set("lr_profile_login","1");
    target.searchParams.set("return_to",location.href);
    if(silent)target.searchParams.set("silent","1");
    location.assign(target.href);
  }
  async refresh(initial=false){
    if(this.busy||this.savingName||document.hidden)return;
    this.busy=true;
    try{
      const response=await fetch(LR_PROFILE,{credentials:"include",cache:"no-store"});
      if(!response.ok)return;
      const data=await response.json();
      const p=data.authenticated===true?{name:String(data.name||"Membro"),originalName:String(data.original_name||data.name||"Membro"),displayName:typeof data.display_name==="string"?data.display_name:"",email:String(data.email||""),roles:Array.isArray(data.roles)?data.roles.filter(r=>Object.hasOwn(LR_ROLES,r)):[]}:null;
      if(JSON.stringify(p)!==JSON.stringify(this.profile)){this.profile=p;this.render()}
      if(initial&&!p&&!this.skipSilent&&location.origin!==LR_CALENDAR&&this.hasAttribute("auto-sso")&&!sessionStorage.getItem("lr_profile_sso_attempted")){
        sessionStorage.setItem("lr_profile_sso_attempted","1");this.login(true);
      }
    }catch{/* Profile service outage never grants access or destroys a valid app session. */}
    finally{this.busy=false}
  }
  render(){
    this.menu.replaceChildren();
    this.close();
    if(!this.profile){this.button.classList.remove("signed-in");this.button.innerHTML=LR_GOOGLE_ICON;this.button.setAttribute("aria-label","Iniciar sessão com Google");return}
    const p=this.profile;
    this.button.classList.add("signed-in");
    this.button.textContent=Array.from(p.name.trim()||p.email||"M")[0].toLocaleUpperCase("pt-PT");
    this.button.setAttribute("aria-label","Perfil de "+p.name);
    const add=(tag,cls,value,parent=this.menu)=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;parent.append(e);return e};
    add("strong","name",p.name);add("span","email",p.email);
    add("div","caption","Definições do perfil");
    const edit=add("button","profile-edit-toggle","Alterar nome de apresentação");
    edit.type="button";edit.setAttribute("aria-expanded","false");
    const form=add("form","profile-edit","");form.hidden=true;
    const label=add("label","","Nome de apresentação",form);
    const input=add("input","","",label);input.type="text";input.name="display_name";input.maxLength=100;input.autocomplete="nickname";input.value=p.displayName||"";input.placeholder=p.originalName;
    add("span","email","Deixa vazio para usar o nome original.",form);
    const actions=add("div","profile-edit-actions","",form);
    const save=add("button","","Guardar",actions);save.type="submit";
    const reset=add("button","","Repor nome original",actions);reset.type="button";reset.addEventListener("click",()=>{input.value="";input.focus()});
    const feedback=add("span","profile-edit-status","",form);feedback.setAttribute("role","status");
    edit.addEventListener("click",()=>{form.hidden=!form.hidden;edit.setAttribute("aria-expanded",String(!form.hidden));if(!form.hidden)input.focus()});
    form.addEventListener("submit",async event=>{
      event.preventDefault();if(this.savingName)return;
      this.savingName=true;save.disabled=true;reset.disabled=true;input.disabled=true;feedback.textContent="";
      try{
        const response=await fetch(LR_PROFILE+"/display-name",{method:"POST",credentials:"include",cache:"no-store",body:new URLSearchParams({display_name:input.value})});
        const data=await response.json();
        if(!response.ok||data.authenticated!==true)throw Error(typeof data.detail==="string"?data.detail:"Não foi possível guardar o nome.");
        this.profile={name:String(data.name||"Membro"),originalName:String(data.original_name||"Membro"),displayName:typeof data.display_name==="string"?data.display_name:"",email:String(data.email||""),roles:Array.isArray(data.roles)?data.roles.filter(r=>Object.hasOwn(LR_ROLES,r)):[]};
        this.render();this.menu.hidden=false;this.button.setAttribute("aria-expanded","true");
        window.dispatchEvent(new Event("lr-profile-name-changed"));
      }catch(error){feedback.textContent=error instanceof Error?error.message:"Não foi possível guardar o nome.";}
      finally{this.savingName=false;save.disabled=false;reset.disabled=false;input.disabled=false;}
    });
    const global=p.roles.includes("lr-admin");
    add("div","caption","Roles atribuídas");
    const roles=add("div","roles","");
    for(const role of Object.keys(LR_ROLES).filter(r=>p.roles.includes(r)))add("span","role",LR_ROLES[role],roles);
    if(!p.roles.length)add("span","role","Viewer",roles);
    if(global){
      const inherited=Object.keys(LR_ROLES).filter(r=>r!=="lr-admin"&&!p.roles.includes(r));
      if(inherited.length){
        add("div","caption","Roles herdadas · Admin LR");
        const list=add("div","roles","");
        for(const role of inherited)add("span","role inherited",LR_ROLES[role],list);
      }
    }
    const links=[];
    if(global||p.roles.includes("calendar-admin"))links.push(["Backoffice Calendário","https://calendar.lampasrunners.pt/admin"]);
    if(global||p.roles.includes("registrations-admin"))links.push(["Backoffice Registrations","https://registrations.lampasrunners.pt/admin"]);
    if(global)links.push(["Backoffice central","https://admin.lampasrunners.pt/"]);
    if(global||p.roles.includes("lr-member")||p.roles.includes("calendar-admin"))links.push(["As minhas provas","https://calendar.lampasrunners.pt/profile"]);
    if(links.length){add("div","caption","Os teus acessos");const list=add("div","links","");for(const [label,href] of links){
      const target=new URL(href);
      const currentPath=location.pathname.replace(/\/+$/,"")||"/";
      const targetPath=target.pathname.replace(/\/+$/,"")||"/";
      const active=target.origin===location.origin&&(targetPath==="/"?currentPath==="/":currentPath===targetPath||currentPath.startsWith(targetPath+"/"));
      const link=add("a",active?"active":"",label+(active?"":" ↗"),list);
      link.href=href;
      if(active)link.setAttribute("aria-current","page");
    }}
    if(this.hasAttribute("app-settings") && (global||p.roles.includes("lr-member")||p.roles.includes("calendar-admin"))){
      add("div","caption","Preferências da aplicação");
      const settings=add("button","app-settings",this.getAttribute("app-settings")||"Personalizar página");
      settings.type="button";
      settings.addEventListener("click",()=>{this.close();this.dispatchEvent(new CustomEvent("lr-app-settings",{bubbles:true,composed:true}));});
    }
    const logout=add("button","logout","Terminar sessão");logout.type="button";logout.addEventListener("click",()=>{
      const form=document.createElement("form");form.method="post";form.action=LR_PROFILE+"/logout";
      const field=document.createElement("input");field.type="hidden";field.name="return_to";field.value=location.href;
      form.append(field);document.body.append(form);form.submit();
    });
  }
}
if(!customElements.get("lr-profile-menu"))customElements.define("lr-profile-menu",LampasProfileMenu);
