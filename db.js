// Camada de dados (IndexedDB). Só este arquivo e o draft em extras.js tocam o armazenamento.
// Tabelas: orcamentos (chave id), clientes (chave: nome), servicos (chave: descrição)
let cache={orcamentos:[],clientes:[],servicos:[]},db;
const TABELAS=Object.keys(cache);
const chave=s=>String(s||'').trim().toLowerCase();

const abrir=()=>new Promise((ok,erro)=>{
  const r=indexedDB.open('sttippe',1);
  r.onupgradeneeded=()=>{
    r.result.createObjectStore('orcamentos',{keyPath:'id'});
    r.result.createObjectStore('clientes',{keyPath:'chave'});
    r.result.createObjectStore('servicos',{keyPath:'chave'});
  };
  r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error);
});
const ler=t=>new Promise((ok,erro)=>{const r=db.transaction(t).objectStore(t).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error)});

// Grava tudo numa transação: ou entra tudo, ou nada
function gravar(){
  if(!db)return;
  const tx=db.transaction(TABELAS,'readwrite');
  tx.objectStore('orcamentos').clear();
  TABELAS.forEach(t=>cache[t].forEach(x=>tx.objectStore(t).put(x)));
  tx.onabort=()=>alert('Não consegui gravar no banco. Baixe um backup.');
}
// Upsert: atualiza se a chave existe, insere se não existe
function upsert(tabela,reg){
  const i=cache[tabela].findIndex(x=>x.chave===reg.chave);
  if(i<0)cache[tabela].push(reg);else cache[tabela][i]={...cache[tabela][i],...reg};
}
function derivar(lista){
  [...lista].sort((a,b)=>String(a.data).localeCompare(String(b.data))).forEach(o=>{
    if(chave(o.cliente)){
      const c={chave:chave(o.cliente),nome:o.cliente.trim()};
      ['ac','telefone','email'].forEach(k=>{if(o[k])c[k]=o[k]});
      upsert('clientes',c);
    }
    (o.investimento||[]).forEach(i=>{if(chave(i.d))upsert('servicos',{chave:chave(i.d),d:i.d.trim(),v:i.v,data:o.data})});
  });
}
// Mesmos nomes de função do app.js, agora apontando para o banco
saved=()=>structuredClone(cache.orcamentos);
persist=lista=>{cache.orcamentos=structuredClone(lista);derivar(lista);gravar()};

function sugestoes(){
  clientes();
  $('#servicos').innerHTML=cache.servicos.map(s=>`<option value="${esc(s.d)}">${money(s.v)}</option>`).join('');
}
clientes=()=>{$('#clientes').innerHTML=cache.clientes.map(c=>`<option value="${esc(c.nome)}">`).join('')};

// Escolheu cliente ou serviço conhecido: preenche o resto
document.addEventListener('focusin',e=>{if(e.target.matches('[data-inv-d]'))e.target.setAttribute('list','servicos')});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.matches('[data-f="cliente"]')){
    const c=cache.clientes.find(x=>x.chave===chave(el.value));
    if(c){collect();['ac','telefone','email'].forEach(k=>state[k]=c[k]||'');renderForm();autosave()}
  }
  if(el.matches('[data-inv-d]')){
    const s=cache.servicos.find(x=>x.chave===chave(el.value));
    if(s){state.investimento[el.dataset.invD].v=s.v;renderForm();autosave()}
  }
});
$('#btnSave').addEventListener('click',sugestoes);

$('#btnBackup').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({versao:1,...cache})],{type:'application/json'}));
  a.download=`backup-sttippe-${hoje()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
// Restaurar junta com o que existe; em chave repetida, vale o backup
$('#restoreFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const b=JSON.parse(await f.text());
    if(!TABELAS.every(t=>Array.isArray(b[t])))throw 0;
    TABELAS.forEach(t=>{const k=t==='orcamentos'?'id':'chave';cache[t]=[...new Map([...cache[t],...b[t]].map(x=>[x[k],x])).values()]});
    gravar();sugestoes();toast('Backup restaurado');
  }catch{alert('Esse arquivo não é um backup válido')}
};

// Numeração: ANO-0001, sequencial, sem reaproveitar número de orçamento excluído
const partes=n=>String(n||'').split('-').map(Number);
const contador=()=>{try{return JSON.parse(localStorage.getItem('sttippe-seq'))||{}}catch{return{}}};
function ultimo(ano){return Math.max(contador()[ano]||0,...cache.orcamentos.map(o=>{const[a,n]=partes(o.numero);return a===ano&&n||0}))}
nextNumber=()=>{const ano=new Date().getFullYear();return `${ano}-${String(ultimo(ano)+1).padStart(4,'0')}`};
function registrar(lista){
  const c=contador();
  lista.forEach(o=>{const[a,n]=partes(o.numero);if(a&&n)c[a]=Math.max(c[a]||0,n)});
  localStorage.setItem('sttippe-seq',JSON.stringify(c));
}
const persistirBase=persist;
persist=lista=>{registrar(cache.orcamentos);persistirBase(lista);registrar(lista)};
// Troca o número se estiver vazio, repetido ou, em orçamento novo, já consumido
function numerar(){
  const salvo=cache.orcamentos.some(o=>o.id===state.id);
  const repetido=cache.orcamentos.some(o=>o.id!==state.id&&o.numero===state.numero);
  const[a,n]=partes(state.numero);
  if(!state.numero||repetido||(!salvo&&n<=ultimo(a))){state.numero=nextNumber();renderForm();autosave()}
}
const salvarBase=save;
$('#btnSave').onclick=()=>{collect();numerar();salvarBase()};

(async()=>{
  try{
    db=await abrir();
    for(const t of TABELAS)cache[t]=await ler(t);
    // Migração única dos orçamentos antigos do localStorage (a cópia antiga fica lá)
    if(!localStorage.getItem('sttippe-migrado')){
      const antigos=JSON.parse(localStorage.getItem('sttippe-orcamentos')||'[]');
      if(antigos.length)persist([...new Map([...antigos,...cache.orcamentos].map(o=>[o.id,o])).values()]);
      localStorage.setItem('sttippe-migrado','1');
    }
    sugestoes();numerar();
  }catch{alert('O banco de dados não abriu neste navegador. Não salve orçamentos antes de resolver.')}
})();
