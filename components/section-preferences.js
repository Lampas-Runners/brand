// Shared SectionPreferences UI. Consumers supply data and persist emitted changes.
const template = document.createElement('template');
template.innerHTML = `
<style>
:host{display:inline-grid;flex:0 0 auto;vertical-align:middle;line-height:normal;font:400 13px var(--lr-font-body,"DM Sans",sans-serif);color:var(--lr-color-navy-secondary,#172d46)}
*,*::before,*::after{box-sizing:border-box}
button,input,select{font:inherit}
.trigger{display:inline-grid;place-items:center;width:32px;height:32px;border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:8px;color:var(--lr-color-navy-secondary,#172d46);background:var(--lr-color-beige-light,#fbf8f1);cursor:pointer;padding:0}
.trigger:hover{background:var(--lr-color-beige-soft,#f1ede2)}
.trigger:focus-visible{outline:2px solid var(--lr-color-navy-secondary,#172d46);outline-offset:2px}
.trigger[aria-expanded=true]{outline:2px solid var(--lr-color-navy-secondary,#172d46);outline-offset:1px}
.panel{position:fixed;inset:auto;margin:0;width:min(285px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;background:#faf7ef;border:1px solid var(--lr-color-beige-border,#d9cfbd);border-radius:12px;box-shadow:0 12px 30px #08294b26;padding:14px;color:#08294b;font-size:13px;text-align:left}
.panel>strong{display:block;font-size:14px}.panel>p{font-size:11px;color:#687484;margin:5px 0 12px}
fieldset{display:grid;gap:10px;min-width:0;margin:0;padding:0;border:0}
legend{font-size:11px;font-weight:700;color:#687484;margin-bottom:7px}
label{display:flex;align-items:center;gap:8px;cursor:pointer}
input{accent-color:#08294b;width:16px;height:16px;margin:0;flex:0 0 auto}
.select{justify-content:space-between}
select{background:#fff;color:#08294b;border:1px solid #d9cfbd;border-radius:6px;padding:5px;max-width:100%}
.reset{font:inherit;text-align:left;color:#08294b;background:none;border:0;border-top:1px solid #d9cfbd;padding:9px 0 0;cursor:pointer}
button:disabled,fieldset:disabled label{cursor:default}
small{display:block;margin-top:8px} [hidden]{display:none}
.error{padding:10px 12px;border-radius:6px;font-size:12px;background:#f4e1dc;color:#8e493f}
</style>
<button class="trigger" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="panel"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--lr-color-beige-light,#fbf8f1)"/><circle cx="15" cy="12" r="2" fill="var(--lr-color-beige-light,#fbf8f1)"/><circle cx="9" cy="18" r="2" fill="var(--lr-color-beige-light,#fbf8f1)"/></svg></button>
<div id="panel" class="panel" popover="manual" role="dialog"><strong></strong><p></p><fieldset></fieldset><small role="status" hidden>A guardar…</small><small class="error" role="alert" hidden></small></div>`;

let active=null;
export function menuPosition(anchor, panel, width, height){
 return {left:Math.max(8,Math.min(anchor.right-panel.width,width-panel.width-8)),
 top:anchor.bottom+8+panel.height<=height-8?anchor.bottom+8:Math.max(8,anchor.top-panel.height-8)};
}
export class SectionPreferences extends HTMLElement{
 constructor(){
  super();
  this.attachShadow({mode:'open'}).append(template.content.cloneNode(true));
  this.trigger=this.shadowRoot.querySelector('.trigger');
  this.panel=this.shadowRoot.querySelector('.panel');
  this.fields=this.panel.querySelector('fieldset');
  this._model={};this.opened=false;
  this.place=()=>{if(!this.opened)return;const p=menuPosition(this.trigger.getBoundingClientRect(),this.panel.getBoundingClientRect(),innerWidth,innerHeight);this.panel.style.left=p.left+'px';this.panel.style.top=p.top+'px';};
  this.outside=e=>{if(!e.composedPath().includes(this))this.close();};
  this.escape=e=>{if(e.key==='Escape'){e.preventDefault();this.close(true);}};
  this.trigger.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();this.opened?this.close():this.open();});
  this.panel.addEventListener('click',e=>e.stopPropagation());
 }
 connectedCallback(){if(Object.prototype.hasOwnProperty.call(this,'model')){const value=this.model;delete this.model;this.model=value;}else this.render();}
 disconnectedCallback(){this.close();}
 set model(value){this._model=value||{};this.render();}
 get model(){return this._model;}
 emit(name,value){this.dispatchEvent(new CustomEvent('preference-change',{detail:{name,value},bubbles:true,composed:true}));}
 render(){
  const m=this._model,label=m.label||'Preferências da secção';
  this.trigger.title=label;this.trigger.setAttribute('aria-label',label);
  this.panel.setAttribute('aria-label',label);
  this.panel.querySelector('strong').textContent=label;
  this.panel.querySelector('p').textContent=m.description||'As alterações são guardadas na tua conta.';
  this.fields.disabled=Boolean(m.disabled||m.busy);
  const old=this.shadowRoot.activeElement?.dataset?.focusKey;
  this.fields.replaceChildren();
  for(const field of m.fields||[]){
   if(field.type==='radio'){
    const group=document.createElement('fieldset'),legend=document.createElement('legend');
    legend.textContent=field.label;group.append(legend);
    for(const option of field.options)group.append(this.inputLabel(field,option));
    this.fields.append(group);
   }else if(field.type==='select'){
    const label=document.createElement('label'),select=document.createElement('select');
    label.className='select';label.append(document.createTextNode(field.label));
    select.dataset.focusKey=field.name;
    for(const item of field.options){const option=document.createElement('option');option.value=String(item.value);option.textContent=item.label;select.append(option);}
    select.value=String(field.value);
    select.addEventListener('change',()=>this.emit(field.name,field.options[select.selectedIndex].value));
    label.append(select);this.fields.append(label);
   }else this.fields.append(this.inputLabel(field));
  }
  const reset=document.createElement('button');reset.type='button';reset.className='reset';reset.dataset.focusKey='reset';reset.textContent='Repor padrão';
  reset.addEventListener('click',()=>this.emit('reset',null));this.fields.append(reset);
  this.panel.querySelector('[role=status]').hidden=!m.busy;
  const error=this.panel.querySelector('[role=alert]');error.textContent=m.error||'';error.hidden=!m.error;
  if(old&&this.opened&&!this.fields.disabled){Array.from(this.fields.querySelectorAll('[data-focus-key]')).find(el=>el.dataset.focusKey===old)?.focus({preventScroll:true});}
  this.place();
 }
 inputLabel(field,option){
  const label=document.createElement('label'),input=document.createElement('input');
  input.type=option?'radio':'checkbox';input.name=field.name;
  input.dataset.focusKey=field.name+(option?':'+option.value:'');
  input.checked=option?field.value===option.value:Boolean(field.value);
  input.addEventListener('change',()=>{if(!option||input.checked)this.emit(field.name,option?option.value:input.checked);});
  label.append(input,document.createTextNode(option?option.label:field.label));return label;
 }
 open(){
  if(this.opened)return;active?.close();active=this;this.opened=true;
  this.panel.style.visibility='hidden';this.panel.showPopover();this.place();this.panel.style.visibility='visible';
  this.trigger.setAttribute('aria-expanded','true');
  this.observer=new ResizeObserver(this.place);this.observer.observe(this.panel);
  window.addEventListener('resize',this.place);window.addEventListener('scroll',this.place,true);
  document.addEventListener('pointerdown',this.outside,true);document.addEventListener('keydown',this.escape);
 }
 close(focus=false){
  if(!this.opened)return;this.opened=false;if(active===this)active=null;
  if(this.panel.matches(':popover-open'))this.panel.hidePopover();
  this.trigger.setAttribute('aria-expanded','false');
  this.observer?.disconnect();window.removeEventListener('resize',this.place);window.removeEventListener('scroll',this.place,true);
  document.removeEventListener('pointerdown',this.outside,true);document.removeEventListener('keydown',this.escape);
  if(focus)this.trigger.focus();
 }
}
if(!customElements.get('lr-section-preferences'))customElements.define('lr-section-preferences',SectionPreferences);
