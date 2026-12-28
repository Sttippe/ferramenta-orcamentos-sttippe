// Melhorias de uso: seções recolhíveis, salvamento automático, WhatsApp, status e celular
const DRAFT='sttippe-rascunho';

// Seções que abrem e fecham (só a primeira começa aberta)
$$('.form-panel h2').forEach((h,i)=>{
  const d=document.createElement('details'),s=document.createElement('summary');
  d.open=i===0;s.textContent=h.textContent;d.append(s);h.before(d);
  let n=h.nextSibling;
  while(n&&n.nodeName!=='H2'){const prox=n.nextSibling;d.append(n);n=prox}
  h.remove();
});

// Salvamento automático do que está na tela
function autosave(){try{localStorage.setItem(DRAFT,JSON.stringify(collect()))}catch{}}
['input','change','click'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(autosave)));
try{const r=JSON.parse(localStorage.getItem(DRAFT));if(r){state={...defaultState(),...r};renderForm()}}catch{}

// Clientes já salvos aparecem como sugestão
function clientes(){$('#clientes').innerHTML=[...new Set(saved().map(x=>x.cliente).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join('')}
clientes();$('#btnSave').addEventListener('click',clientes);

// Situação de cada orçamento na lista de salvos
const STATUS=['Em aberto','Enviado','Aprovado','Recusado'];
const listaOriginal=renderSaved;
renderSaved=function(){
  listaOriginal();
  const lista=saved();
  $$('#savedList .saved').forEach((el,i)=>{
    const o=lista[i],soma=o.investimento.reduce((a,x)=>a+x.q*x.v,0);
    el.querySelector('small').append(` · ${money(soma)}`);
    const sel=document.createElement('select');
    sel.innerHTML=STATUS.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('');
    sel.onchange=()=>{const l=saved();l[i].status=sel.value;persist(l);if(state.id===o.id)state.status=sel.value};
    el.querySelector('div').append(sel);
  });
};

// Resumo pronto para o WhatsApp (o PDF é anexado à mão)
$('#btnZap').onclick=()=>{
  collect();
  const msg=`Olá! Segue o orçamento nº ${state.numero} da STTIPPE Engenharia.\n\nServiço: ${state.projeto}\nValor total: ${money(total())}\nPrazo de execução: ${state.prazoExecucao} dias corridos\nPagamento: ${state.pagamento}\nValidade: ${state.validade} dias\n\nA proposta completa vai em PDF.`;
  window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
};

// Celular: alterna entre formulário e proposta, ajustando a folha à tela
function ajustar(){$('#doc').style.zoom=Math.min(1,($('.preview-wrap').clientWidth||794)/794)}
$$('.tabs button').forEach(b=>b.onclick=()=>{
  document.body.classList.toggle('ver-doc',b.dataset.tab==='doc');
  $$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));ajustar();
});
addEventListener('resize',ajustar);ajustar();
