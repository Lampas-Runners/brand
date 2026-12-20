/* Lampas Runners shared account menu. Authorization remains server-side in each application. */
const LR_PROFILE = "https://admin.lampasrunners.pt/auth/profile";
const LR_ROLES = {
  "lr-member": "Membro LR",
  "calendar-admin": "Admin Calendário",
  "registrations-admin": "Admin Inscrições",
  "lr-admin": "Admin LR",
  "lr-visitante": "Visitante",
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
    this.root.innerHTML = '<style>:host{display:inline-flex;position:relative;flex:0 0 auto;color:var(--lr-color-navy,#08294b);font-family:var(--lr-font-body,system-ui,sans-serif);z-index:100}*,*::before,*::after{box-sizing:border-box}button,a{font:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid #b5965a;outline-offset:3px}.avatar{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:1px solid #d9cfbd;background:#fff;color:#08294b;font-weight:800;font-size:16px;box-shadow:none;padding:0}.avatar.signed-in{background:#08294b;color:#fff;border-color:#08294b}.menu{position:absolute;top:calc(100% + 10px);right:0;width:min(290px,calc(100vw - 32px));padding:15px;background:#faf7ef;border:1px solid #d9cfbd;border-radius:13px;box-shadow:0 14px 35px #08294b24;text-align:left;white-space:normal;z-index:120}.menu[hidden]{display:none}.name{display:block;font-weight:800;font-size:15px;overflow-wrap:anywhere}.email{display:block;font-size:12px;color:#687484;overflow-wrap:anywhere;margin:3px 0 10px}.caption{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#687484;margin:12px 0 6px}.roles{display:flex;flex-wrap:wrap;gap:5px}.role{font-size:11px;font-weight:650;padding:4px 8px;border-radius:99px;background:#ebe4d4;color:#08294b}.links{display:grid;gap:2px}.links a,.logout,.app-settings,.profile-edit-toggle{display:block;text-decoration:none;text-align:left;color:#08294b;font-weight:650;font-size:13px;padding:8px 0;border:0;background:transparent;width:100%}.role.inherited{background:transparent;border:1px dashed #b6a98e;color:#526477}.links a{border-radius:8px;padding:8px 10px}.links a.active{background:#08294b;color:#fff}.links a.active:hover{text-decoration:none}.links a:hover,.logout:hover,.app-settings:hover{text-decoration:underline}.profile-edit-toggle{font-size:12px;padding:5px 0;color:#526477}.profile-edit{display:grid;gap:8px;margin:6px 0 12px}.profile-edit[hidden]{display:none}.profile-edit label{font-size:12px;font-weight:650}.profile-edit input{width:100%;font:inherit;font-size:14px;padding:8px;border:1px solid #d9cfbd;border-radius:6px;background:#fff;color:#08294b}.profile-edit-actions{display:flex;gap:8px;flex-wrap:wrap}.profile-edit-actions button{font-size:12px;border:1px solid #08294b;border-radius:6px;padding:7px 10px;color:#08294b;background:transparent}.profile-edit-actions button[type=submit]{background:#08294b;color:#fff}.profile-edit-status{font-size:12px;color:#993a28}.logout{border-top:1px solid #d9cfbd;margin-top:8px;padding-top:12px}@media(max-width:640px){.avatar{width:37px;height:37px}.menu{right:0}}.menu{max-height:min(75dvh,600px);overflow-y:auto;overscroll-behavior:contain}.profile-name-row{display:flex;align-items:center;gap:7px;min-width:0}.profile-name-row .name{flex:0 1 auto}.profile-icon-button{display:inline-grid;place-items:center;flex:0 0 27px;width:27px;height:27px;padding:0;border:1px solid #d9cfbd;border-radius:6px;color:#08294b;background:transparent}.profile-icon-button:hover{border-color:#08294b}.profile-save{background:#08294b;color:#fff;border-color:#08294b}.profile-inline-edit{display:flex;align-items:center;gap:5px;width:100%;min-width:0}.profile-inline-edit input{flex:1;min-width:0;font:inherit;font-weight:700;font-size:14px;padding:6px;border:1px solid #9aabba;border-radius:6px;background:#fff;color:#08294b}.profile-name-hint{display:block;color:#687484;font-size:10px;margin-top:5px}.profile-name-row [hidden],.profile-name-hint[hidden],.profile-edit-status[hidden],.functions-detail[hidden]{display:none!important}.profile-functions{margin:8px 0 12px}.personal-box .profile-functions{margin:0 0 3px}.functions-toggle{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:1px solid #d9cfbd;border-radius:9px;color:#08294b;background:#f1ece0;text-align:left;font-size:13px;font-weight:700;touch-action:manipulation;-webkit-touch-callout:none;user-select:none}.functions-icon,.functions-arrow{display:inline-flex}.functions-label{flex:1}.functions-count{border-radius:99px;background:#e2d9c4;padding:2px 8px;font-size:11px}.functions-arrow{transition:transform .15s}.functions-toggle[aria-expanded=true] .functions-arrow{transform:rotate(90deg)}.functions-detail{margin-top:7px;padding:10px;border:1px solid #d9cfbd;border-radius:8px;background:#fffdf6;display:grid;justify-items:start;gap:7px}.functions-heading{font-size:12px;color:#687484}.function-chip{display:inline-flex;align-items:center;gap:5px;border-radius:99px;font-size:11px;font-weight:650;padding:5px 10px;max-width:100%;overflow-wrap:anywhere}.function-parent{background:#08294b;color:white}.function-child{background:#dce4ec;color:#08294b}.functions-children{margin-left:12px;padding-left:13px;border-left:1px solid #aebac7;display:grid;gap:6px;max-width:calc(100% - 12px)}.function-child-row{position:relative}.function-child-row:before{content:"";position:absolute;left:-13px;top:50%;width:10px;border-top:1px solid #aebac7}.backoffice-box{border:1px solid #d9cfbd;background:#f4efe4;border-radius:9px;padding:8px;margin:12px 0 8px}.backoffice-heading{font-size:11px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#687484;padding:3px 8px 6px}.backoffice-box .links a{padding:8px 9px;display:flex;align-items:center;justify-content:space-between}.backoffice-box .links a:not(.active):hover{background:#e8e1d3;text-decoration:none}.account-delete{display:block;width:100%;border:0;background:transparent;text-align:left;padding:9px 0;color:#a52b25;font-size:13px;font-weight:650}.account-delete:hover{text-decoration:underline}.account-delete:disabled{opacity:.6;cursor:wait}.avatar{width:var(--lr-header-action-size,37px);height:var(--lr-header-action-size,37px);min-width:0;font-size:15px}.avatar svg{width:var(--lr-header-action-icon,18px);height:var(--lr-header-action-icon,18px)}.menu{position:fixed;inset:auto;width:min(290px,calc(100vw - 16px));max-height:calc(100dvh - 16px)}</style><button class="avatar" type="button" aria-label="Iniciar sessão com Google" aria-expanded="false">'+LR_GOOGLE_ICON+'</button><div class="menu" hidden></div>';
    this.button=this.root.querySelector("button");
    this.menu=this.root.querySelector(".menu");
    this.onOutside=e=>{if(!e.composedPath().includes(this))this.close()};
    this.onKey=e=>{if(e.key==="Escape"&&!this.menu.hidden){e.preventDefault();this.close();this.button.focus()}};
    this.onPosition=()=>{
      if(this.menu.hidden)return;
      const r=this.button.getBoundingClientRect();
      const w=this.menu.getBoundingClientRect().width;
      const x=Math.max(8,Math.min(r.right-w,innerWidth-w-8));
      const top=Math.max(8,r.bottom+8);
      this.menu.style.left=x+"px";
      this.menu.style.top=top+"px";
      this.menu.style.maxHeight="calc(100dvh - "+(top+8)+"px)";
    };
    this.onRefresh=()=>this.refresh();
    this.onReturn=()=>{if(!document.hidden){this.returnedToTab=true;void this.refresh();}};
    this.activityEvents=["pointerdown","keydown","wheel","touchmove"];
    this.onActivity=event=>{if(event.isTrusted&&!event.repeat)void this.reportActivity();};
    for(const event of this.activityEvents)document.addEventListener(event,this.onActivity,{capture:true,passive:true});
    this.button.addEventListener("click",()=>{if(!this.profile){this.login(false);return}if(!this.menu.hidden){this.close();return}this.render();this.menu.hidden=false;this.onPosition();this.button.setAttribute("aria-expanded","true")});
    document.addEventListener("pointerdown",this.onOutside);
    document.addEventListener("keydown",this.onKey);
    window.addEventListener("resize",this.onPosition);
    window.addEventListener("scroll",this.onPosition,true);
    window.addEventListener("focus",this.onReturn);
    document.addEventListener("visibilitychange",this.onReturn);
    window.addEventListener("lr-profile-refresh",this.onRefresh);
    this.timer=window.setInterval(this.onRefresh,30000);
    const url=new URL(location.href);
    const result=url.searchParams.get("lr_profile_result");
    if(result){url.searchParams.delete("lr_profile_result");history.replaceState(history.state,"",url.href)}
    this.skipSilent=Boolean(result)||url.searchParams.has("logged_out")||url.searchParams.has("sso_checked")||url.searchParams.has("auth_error");
    void this.refresh(true);
  }
  disconnectedCallback(){
    for(const event of this.activityEvents||[])document.removeEventListener(event,this.onActivity,true);
    document.removeEventListener("pointerdown",this.onOutside);
    document.removeEventListener("keydown",this.onKey);
    window.removeEventListener("resize",this.onPosition);
    window.removeEventListener("scroll",this.onPosition,true);
    window.removeEventListener("focus",this.onReturn);
    document.removeEventListener("visibilitychange",this.onReturn);
    window.removeEventListener("lr-profile-refresh",this.onRefresh);
    clearInterval(this.timer);
  }
  close(){this.menu.hidden=true;this.button.setAttribute("aria-expanded","false");this.menu.querySelector(".functions-detail")?.setAttribute("hidden","");this.menu.querySelector(".functions-toggle")?.setAttribute("aria-expanded","false")}
  login(silent){
    if(this.loginPending)return;
    this.loginPending=true;
    const form=document.createElement("form");
    form.method="post";form.action=LR_PROFILE+"/start";
    const target=new URL(location.href);
    for(const key of ["lr_profile_result","sso_checked","auth_error","logged_out"])target.searchParams.delete(key);
    for(const [name,value] of Object.entries({return_to:target.href,silent:silent?"1":"0"})){
      const field=document.createElement("input");field.type="hidden";field.name=name;field.value=value;form.append(field);
    }
    document.body.append(form);form.submit();
  }
  async reportActivity(){
    if(!this.isConnected||!this.profile||document.hidden)return;
    const now=Date.now();
    if(now-(this.activityReportedAt||0)<30000)return;
    this.activityReportedAt=now;
    try{
      await fetch(LR_PROFILE+"/activity",{method:"POST",credentials:"include",cache:"no-store",
        body:new URLSearchParams({activity:"1"}),redirect:"error",signal:AbortSignal.timeout(5000)});
    }catch{/* Activity cannot interrupt navigation or sign-in. */}
  }
  async refresh(initial=false){
    if(this.busy||this.savingName||this.deletingAccount||document.hidden)return;
    this.busy=true;const revision=this.revision;
    try{
      const response=await fetch(LR_PROFILE,{credentials:"include",cache:"no-store"});
      if(!response.ok)return;
      const data=await response.json();
      const p=data.authenticated===true?{name:String(data.name||"Membro"),originalName:String(data.original_name||data.name||"Membro"),displayName:typeof data.display_name==="string"?data.display_name:"",email:String(data.email||""),roles:Array.isArray(data.roles)?Array.from(new Set(data.roles.map(r=>r==="lr-viewer"?"lr-visitante":r).filter(r=>Object.hasOwn(LR_ROLES,r)))):[],accountDeletion:data.account_deletion===true}:null;
      if(this.savingName||this.deletingAccount||revision!==this.revision)return;
      if(JSON.stringify(p)!==JSON.stringify(this.profile)){
        const changed=p&&this.profile&&p.name!==this.profile.name;
        const beganSession=Boolean(p&&!this.profile);
        this.profile=p;
        if(!p)this.activityReportedAt=0;
        if(beganSession)void this.reportActivity();this.render();
        window.dispatchEvent(new CustomEvent("lr-profile-session-changed",{detail:{authenticated:Boolean(p),roles:p?.roles||[]}}));
        if(changed)window.dispatchEvent(new Event("lr-profile-name-changed"));
      }
      const resumeOnReturn=this.returnedToTab&&this.hadProfileInTab;
      this.returnedToTab=false;
      if(p){
        this.hadProfileInTab=true;this.skipSilent=false;
        sessionStorage.removeItem("lr_profile_sso_attempted");
      }
      if((initial||resumeOnReturn)&&!p&&!this.skipSilent&&this.hasAttribute("auto-sso")&&!sessionStorage.getItem("lr_profile_sso_attempted")){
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
    const glyphs={
      edit:'<path d="m15 5 4 4M4 20l5-1 12-12a2.8 2.8 0 0 0-4-4L5 15z"/>',
      save:'<path d="m5 12 4 4L19 6"/>',
      cancel:'<path d="m6 6 12 12M18 6 6 18"/>',
      layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
      arrow:'<path d="m9 6 6 6-6 6"/>',
    };
    const icon=(node,key)=>{node.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+glyphs[key]+'</svg>';};
    const nameRow=add("div","profile-name-row","");
    const name=add("strong","name",p.name,nameRow);
    const edit=add("button","profile-icon-button","",nameRow);
    edit.type="button";edit.title="Editar nome de apresentação";edit.setAttribute("aria-label",edit.title);icon(edit,"edit");
    const form=add("form","profile-inline-edit","",nameRow);form.hidden=true;
    const input=add("input","","",form);input.type="text";input.name="display_name";input.maxLength=100;input.autocomplete="nickname";input.setAttribute("aria-label","Nome de apresentação");input.value=p.name;input.placeholder=p.originalName;
    const save=add("button","profile-icon-button profile-save","",form);save.type="submit";save.title="Guardar nome";save.setAttribute("aria-label",save.title);icon(save,"save");
    const cancel=add("button","profile-icon-button","",form);cancel.type="button";cancel.title="Cancelar edição";cancel.setAttribute("aria-label",cancel.title);icon(cancel,"cancel");
    const hint=add("span","profile-name-hint","Deixa vazio para repor o nome original.");hint.hidden=true;
    const feedback=add("span","profile-edit-status","");feedback.setAttribute("role","status");feedback.hidden=true;
    add("span","email",p.email);
    const setEditing=value=>{name.hidden=value;edit.hidden=value;form.hidden=!value;hint.hidden=!value;feedback.hidden=true;if(value){input.value=p.name;input.focus();input.select();}};
    edit.addEventListener("click",()=>setEditing(true));
    cancel.addEventListener("click",()=>{if(!this.savingName){setEditing(false);edit.focus()}});
    form.addEventListener("keydown",event=>{if(event.key==="Escape"&&!this.savingName){event.stopPropagation();setEditing(false);edit.focus()}});
    form.addEventListener("submit",async event=>{
      event.preventDefault();if(this.savingName)return;
      this.revision=(this.revision||0)+1;this.savingName=true;save.disabled=true;cancel.disabled=true;input.disabled=true;feedback.textContent="";feedback.hidden=true;
      try{
        const response=await fetch(LR_PROFILE+"/display-name",{method:"POST",credentials:"include",cache:"no-store",body:new URLSearchParams({display_name:input.value})});
        const data=await response.json();
        if(!response.ok||data.authenticated!==true)throw Error(typeof data.detail==="string"?data.detail:"Não foi possível guardar o nome.");
        this.profile={name:String(data.name||"Membro"),originalName:String(data.original_name||"Membro"),displayName:typeof data.display_name==="string"?data.display_name:"",email:String(data.email||""),roles:Array.isArray(data.roles)?Array.from(new Set(data.roles.map(r=>r==="lr-viewer"?"lr-visitante":r).filter(r=>Object.hasOwn(LR_ROLES,r)))):[],accountDeletion:data.account_deletion===true};
        const wasOpen=!this.menu.hidden;
        this.render();if(wasOpen){this.menu.hidden=false;this.button.setAttribute("aria-expanded","true");}
        window.dispatchEvent(new Event("lr-profile-name-changed"));
      }catch(error){feedback.textContent=error instanceof Error?error.message:"Não foi possível guardar o nome.";feedback.hidden=false;}
      finally{this.savingName=false;save.disabled=false;cancel.disabled=false;input.disabled=false;}
    });
    const global=p.roles.includes("lr-admin");
    const uniqueRoles=Object.keys(LR_ROLES).filter(r=>p.roles.includes(r));
    const effective=global?Object.keys(LR_ROLES).filter(r=>r!=="lr-visitante"):uniqueRoles;
    const group=add("div","profile-functions","");
    const toggle=add("button","functions-toggle","",group);toggle.type="button";toggle.setAttribute("aria-expanded","false");
    icon(add("span","functions-icon","",toggle),"layers");
    add("span","functions-label","Funções",toggle);
    add("span","functions-count",String(effective.length||1),toggle);
    icon(add("span","functions-arrow","",toggle),"arrow");
    const panel=add("div","functions-detail","",group);panel.hidden=true;
    add("strong","functions-heading","As tuas funções",panel);
    const roleChip=(r,parent,cls)=>{const chip=add("span","function-chip "+cls,LR_ROLES[r]||"Visitante",parent);return chip;};
    if(global){
      roleChip("lr-admin",panel,"function-parent");
      const children=add("div","functions-children","",panel);
      for(const r of ["calendar-admin","registrations-admin","lr-member"]){
        const row=add("div","function-child-row","",children);
        const chip=roleChip(r,row,"function-child");
        chip.title="Herdada de Admin LR";chip.setAttribute("aria-label",LR_ROLES[r]+", herdada de Admin LR");
      }
    }else{
      for(const r of uniqueRoles.length?uniqueRoles:["visitante"])roleChip(r,panel,"function-parent");
    }
    const show=value=>{panel.hidden=!value;toggle.setAttribute("aria-expanded",String(value));};
    toggle.addEventListener("click",()=>show(panel.hidden));
    group.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){e.stopPropagation();show(false);toggle.focus()}});
    const links=[];
    if(global||p.roles.includes("calendar-admin"))links.push(["Calendário","https://calendar.lampasrunners.pt/admin"]);
    if(global||p.roles.includes("registrations-admin"))links.push(["Inscrições","https://registrations.lampasrunners.pt/admin"]);
    if(global)links.push(["Admin","https://admin.lampasrunners.pt/"]);
    if(links.length){const section=add("section","backoffice-box","");section.setAttribute("aria-label","Backoffice");add("div","backoffice-heading","Backoffice",section);const list=add("div","links","",section);for(const [label,href] of links){
      const target=new URL(href);
      const currentPath=location.pathname.replace(/\/+$/,"")||"/";
      const targetPath=target.pathname.replace(/\/+$/,"")||"/";
      const active=target.origin===location.origin&&(targetPath==="/"?currentPath==="/":currentPath===targetPath||currentPath.startsWith(targetPath+"/"));
      const link=add("a",active?"active":"",label,list);if(!active)add("span","","↗",link).setAttribute("aria-hidden","true");
      link.href=href;
      if(active)link.setAttribute("aria-current","page");
    }}
    const personal=add("section","backoffice-box personal-box","");
    personal.setAttribute("aria-label","Área pessoal");
    add("div","backoffice-heading","Área pessoal",personal);
    personal.appendChild(group);
    if(global||p.roles.includes("lr-member")||p.roles.includes("calendar-admin")){
      const personalLinks=add("div","links","",personal);
      const target=new URL("https://calendar.lampasrunners.pt/profile");
      const active=location.origin===target.origin&&location.pathname.replace(/\/+$/,"")===target.pathname;
      const link=add("a",active?"active":"","As minhas provas",personalLinks);
      link.href=target.href;
      if(active)link.setAttribute("aria-current","page");
    }
    if(this.hasAttribute("app-settings") && (global||p.roles.includes("lr-member")||p.roles.includes("calendar-admin"))){
      add("div","caption","Preferências da aplicação");
      const settings=add("button","app-settings",this.getAttribute("app-settings")||"Personalizar página");
      settings.type="button";
      settings.addEventListener("click",()=>{this.close();this.dispatchEvent(new CustomEvent("lr-app-settings",{bubbles:true,composed:true}));});
    }
    if(p.accountDeletion){
      const deletion=add("button","account-delete","Eliminar conta");deletion.type="button";
      deletion.addEventListener("click",async()=>{
        if(this.deletingAccount||this.savingName)return;
        if(!window.confirm("Eliminar a tua conta e os dados associados nos Lampas Runners? Esta ação é irreversível. Para regressares, terás de criar uma nova conta."))return;
        this.deletingAccount=true;deletion.disabled=true;this.revision=(this.revision||0)+1;
        try{
          const post=async(path,fields)=>{
            const response=await fetch(LR_PROFILE+path,{method:"POST",credentials:"include",cache:"no-store",body:new URLSearchParams(fields)});
            if(!response.ok){
              if(response.status===401)throw Error("A sessão terminou. Inicia sessão novamente para verificar o estado da conta.");
              if(response.status===403||response.status===409){
                const error=await response.json().catch(()=>null);
                throw Error(typeof error?.detail==="string"?error.detail:"Não foi possível autorizar a eliminação desta conta.");
              }
              throw Error("Não foi possível concluir a eliminação. Podes tentar novamente.");
            }
            return response.json();
          };
          const {ticket}=await post("/delete/prepare",{confirm:"1"});
          if(typeof ticket!=="string")throw Error("Não foi possível preparar a eliminação.");
          const confirmation=window.prompt("Confirma a eliminação definitiva. Escreve ELIMINAR para prosseguir. Esta ação não pode ser anulada.");
          if(confirmation!=="ELIMINAR")return;
          const result=await post("/delete",{ticket,confirm:confirmation});
          if(result.deleted!==true)throw Error("Não foi possível confirmar a eliminação.");
          this.profile=null;this.skipSilent=true;
          sessionStorage.setItem("lr_profile_sso_attempted","1");
          this.render();
          window.dispatchEvent(new CustomEvent("lr-profile-session-changed",{detail:{authenticated:false,roles:[]}}));
          window.location.replace("https://www.lampasrunners.pt/?lr_profile_result=logged_out");
        }catch(error){window.alert(error instanceof Error?error.message:"Não foi possível concluir a eliminação.");}
        finally{this.deletingAccount=false;deletion.disabled=false;}
      });
    }
    const logout=add("button","logout","Terminar sessão");logout.type="button";logout.addEventListener("click",()=>{
      const form=document.createElement("form");form.method="post";form.action=LR_PROFILE+"/logout";
      const field=document.createElement("input");field.type="hidden";field.name="return_to";field.value=location.href;
      form.append(field);document.body.append(form);form.submit();
    });
  }
}
if(!customElements.get("lr-profile-menu"))customElements.define("lr-profile-menu",LampasProfileMenu);
