import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const vmContext = fields => vm.createContext({window:{},URL,...fields});

const source=readFileSync(new URL('../components/header.js',import.meta.url),'utf8');

test('the individual read button is separate from the destination and marks only its row',async()=>{
  class Element {
    constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.attributes={};}
    append(...children){for(const child of children){child.parent=this;this.children.push(child);}}
    setAttribute(key,value){this.attributes[key]=value;}
    removeAttribute(key){delete this.attributes[key];}
    addEventListener(event,handler){this.handlers[event]=handler;}
    replaceChildren(){this.children=[];}
    remove(){this.parent.children=this.parent.children.filter(item=>item!==this);}
    focus(){this.focused=true;}
  }
  const doc={createElement:tag=>new Element(tag)};
  const navigated=[];
  const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}},document:doc,URL,setTimeout,clearTimeout,location:{assign:url=>navigated.push(url)}});
  vm.runInContext(source,context);
  const items=[1,2].map(id=>({id,title:"Novo membro",detail:"Corredor",href:"https://admin.lampasrunners.pt/?member="+id}));
  const marks=[];
  const notifications=Object.assign(Object.create(vm.runInContext('LampasNotifications.prototype',context)),{
    items,list:new Element('ul'),all:{},older:{},view:'all',generation:1,shadowRoot:{},
    mark:async(...args)=>{marks.push(args);},refreshCount:async()=>{},
    close:()=>assert.fail('the read button must not close the panel')
  });
  notifications.render();
  const [row]=notifications.list.children;
  const [link,button]=row.children;
  assert.equal(link.tagName,'a');
  assert.equal(button.tagName,'button');
  assert.equal(link.children.length,1);
  assert.equal(button.children[0].className,'dot');
  notifications.shadowRoot.activeElement=button;
  button.handlers.click();
  await new Promise(setImmediate);
  assert.deepEqual(marks,[[1]]);
  assert.ok(items[0].read_at);
  assert.equal(items[1].read_at,undefined);
  assert.equal(row.children.length,1);
  assert.equal(link.focused,true);
  let prevented=false;
  await notifications.list.children[1].children[0].handlers.click({preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
  assert.deepEqual(marks,[[1],[2]]);
  assert.ok(items[1].read_at);
  assert.deepEqual(navigated,["https://admin.lampasrunners.pt/?member=2"]);
  await notifications.list.children[1].children[0].handlers.click({preventDefault(){assert.fail("read links navigate natively");}});
  assert.equal(marks.length,2);
});

test('mark-all is account-wide even when viewing only read notifications',async()=>{
  const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}},Intl});
  vm.runInContext(source,context);
  const hits=[];
  const notifications=Object.assign(Object.create(vm.runInContext('LampasNotifications.prototype',context)),{
    items:[],all:{disabled:false},badge:{},bell:{setAttribute(){}},view:'read',unread:2,generation:1,loadVersion:1,shadowRoot:{},
    request:async(path)=>{hits.push(path);},load:async function(){this.unread=0;hits.push("reload");}
  });
  await notifications.markAll();
  assert.deepEqual(hits,["/v1/read-all","reload"]);
  assert.ok(notifications.all.disabled);
  assert.doesNotMatch(source,/close-panel|aria-label="Fechar notificações"/);
  assert.match(source,/if\(this\.panel\.matches\(":popover-open"\)\)\{this\.close\(\);return;\}/);
  assert.match(source,/aria-label="Marcar todas como lidas"/);
});


test('a visible bell does not fetch private data before session verification', async()=>{
  const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}},Intl});
  vm.runInContext(source,context);
  let status;
  const notifications=Object.assign(Object.create(vm.runInContext('LampasNotifications.prototype',context)),{
    request:async()=>assert.fail('an unverified session must not fetch the inbox'),
    say:value=>{status=value;}
  });
  await notifications.load();
  assert.equal(status,"A validar sessão…");
  await assert.rejects(notifications.getTicket(undefined),/Session unavailable/);
});

test('the inbox and unread badge share one ticket request and discard an old session', async()=>{
  const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}},Intl});
  vm.runInContext(source,context);
  let calls=0, release;
  const notifications=Object.assign(Object.create(vm.runInContext('LampasNotifications.prototype',context)),{
    generation:1,session:true,
    issueTicket(){calls++;return new Promise(resolve=>{release=resolve;});}
  });
  const a=notifications.getTicket(1), b=notifications.getTicket(1);
  assert.equal(calls,1);
  release("fixture");
  assert.deepEqual(await Promise.all([a,b]),["fixture","fixture"]);
  notifications.generation++;
  await assert.rejects(notifications.getTicket(1),/Session unavailable/);
});

test('the first inbox page loads the account filter and an explicit choice saves it', async()=>{
  const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}},Intl,URLSearchParams});
  vm.runInContext(source,context);
  const hits=[];
  let saved='unread';
  const client=Object.assign(Object.create(vm.runInContext('LampasNotifications.prototype',context)),{
    session:true,generation:1,loadVersion:0,view:'all',items:[],older:{},readFilter:{},filterTrigger:{toggleAttribute(){}},
    request:async(path,body)=>{
      hits.push([path,body]);if(body){saved=body.status;return {status:saved};}
      return {status:saved,items:[],next:null};
    },
    render(){},say(){},place(){},refreshCount(){}
  });
  await client.load();
  assert.equal(client.readFilter.value,'unread');
  assert.match(hits[0][0],/^\/v1\/inbox\?limit=10$/);
  await client.saveView('read');
  assert.equal(hits[1][0],'/v1/preferences');
  assert.equal(hits[1][1].status,'read');
  assert.equal(client.view,'read');
  assert.equal(client.readFilter.disabled,false);
  assert.doesNotMatch(source,/Guardar neste dispositivo|lr_notifications_filter/);
});
