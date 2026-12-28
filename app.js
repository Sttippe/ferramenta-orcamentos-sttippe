const hoje=()=>new Date().toLocaleDateString('sv-SE');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const templates={
sopro:'O presente orçamento tem por objetivo o desenvolvimento e a confecção de molde de sopro para a peça indicada, contemplando projeto, usinagem, montagem, ajustes e try out em máquina, garantindo qualidade dimensional, repetibilidade e produtividade no processo de sopro.',
injecao:'O presente orçamento tem por objetivo o desenvolvimento e a confecção de molde de injeção para a peça indicada, contemplando projeto, usinagem, montagem, ajustes e try out em máquina, garantindo qualidade dimensional e estabilidade do processo de injeção.',
modificacao:'O presente orçamento tem por objetivo a execução de modificações no molde indicado, contemplando os ajustes de usinagem necessários, garantindo o correto funcionamento, a qualidade dimensional da peça e a confiabilidade do processo produtivo.',
manutencao:'O presente orçamento tem por objetivo a manutenção corretiva/preventiva do molde indicado, contemplando desmontagem, inspeção, recuperação dos componentes, montagem, ajustes e testes funcionais.',
produto:'O presente orçamento tem por objetivo o desenvolvimento do produto indicado, da concepção à entrega para produção, contemplando estudos de viabilidade, projeto 3D, definição do processo produtivo e acompanhamento da ferramentaria.'};
const scopeSuggestions=['Projeto 3D do molde','Confecção de postiços bi-partidos','Usinagem dos alojamentos','Fornecimento e instalação de pinos centralizadores','Ajuste, montagem e testes funcionais do conjunto','Acompanhamento de try out em máquina','Usinagem CNC das cavidades','Tratamento térmico dos componentes','Polimento das cavidades','Documentação técnica e desenhos'];
let state;
function defaultState(){const y=new Date().getFullYear();return{id:Date.now(),numero:`${y}-0001`,data:hoje(),validade:30,cliente:'Empresa Exemplo (fictício)',ac:'Compras / Engenharia',projeto:'Modificações no molde — peça exemplo',codMolde:'A DEFINIR',codPeca:'Peça exemplo',maquina:'A DEFINIR',quantidade:'01',revisao:'A DEFINIR',referencia:'Conforme amostra / desenho',objeto:templates.modificacao,escopo:['Confecção de postiços bi-partidos','Usinagem dos alojamentos','Ajuste, montagem e testes funcionais do conjunto','Acompanhamento de try out em máquina'],premissas:[['Serviço baseado nas informações fornecidas pelo cliente.',1],['O molde será recebido em nossa unidade.',1],['Dimensões e tolerâncias conforme desenho ou amostra do cliente.',1],['Não contempla alterações no projeto original.',1],['Transporte não incluso.',1]],prazoLevantamento:2,prazoExecucao:10,prazoTexto:'Após aprovação das dimensões e aplicações, inicia-se o prazo de execução para usinagem, montagem e ajustes finais.',investimento:[{d:'Confecção de postiços',q:1,v:6200},{d:'Usinagem dos alojamentos',q:1,v:2500},{d:'Ajustes, montagem e testes funcionais',q:1,v:2200}],pagamento:'28 DDL',impostos:'Inclusos',frete:'Não incluso',garantia:6,naoIncluso:[['Itens não relacionados no escopo descrito.',1],['Alterações solicitadas posteriormente.',1],['Materiais adicionais não previstos.',1],['Serviços de terceiros.',1],['Transporte, quando não contemplado.',1]],observacoes:'Este orçamento considera as informações fornecidas pelo cliente.\nQuaisquer alterações no escopo poderão impactar prazo e valor.\nEm caso de dúvidas técnicas, nossa equipe está à disposição para esclarecimentos.'}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function collect(){$$('[data-f]').forEach(el=>state[el.dataset.f]=el.type==='number'?Number(el.value):el.value);return state}
function total(){return state.investimento.reduce((a,i)=>a+(Number(i.q)||0)*(Number(i.v)||0),0)}
function extenso(n){
 const u=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'],d=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'],c=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
 const t=x=>x===100?'cem':[c[Math.floor(x/100)],x%100<20?u[x%100]:[d[Math.floor((x%100)/10)],u[x%10]].filter(Boolean).join(' e ')].filter(Boolean).join(' e ');
 const tot=Math.round(n*100),int=Math.floor(tot/100),cent=tot%100;
 const mi=Math.floor(int/1e6),mil=Math.floor(int/1000)%1000,r=int%1000,p=[];
 if(mi)p.push(t(mi)+(mi>1?' milhões':' milhão'));
 if(mil)p.push(mil===1?'mil':t(mil)+' mil');
 if(r)p.push(t(r));
 const ult=r||mil*1000;
 if(p.length>1&&(ult<100||ult%100===0||(!r&&(mil<100||mil%100===0)))){const f=p.pop();p.push(p.pop()+' e '+f)}
 let s=int?p.join(' ')+(mi&&!mil&&!r?' de':'')+(int===1?' real':' reais'):'';
 if(cent)s+=(s?' e ':'')+t(cent)+(cent===1?' centavo':' centavos');
 s=s||'zero real';
 return s.charAt(0).toUpperCase()+s.slice(1)}
function fmtDate(s){if(!s)return'';const[a,b,c]=s.split('-');return`${c}/${b}/${a}`}
function renderForm(){
 $$('[data-f]').forEach(el=>el.value=state[el.dataset.f]??'');
 $('#scopeList').innerHTML=state.escopo.map((s,i)=>`<div class="row"><input value="${esc(s)}" data-scope="${i}"><span class="move"><button class="btn icon" data-up="${i}">↑</button><button class="btn icon" data-down="${i}">↓</button><button class="btn icon" data-del-scope="${i}">×</button></span></div>`).join('');
 const checks=(arr,name)=>arr.map((p,i)=>`<label class="check"><input type="checkbox" data-${name}="${i}" ${p[1]?'checked':''}><span>${esc(p[0])}</span><button class="btn icon" data-del-${name}="${i}">×</button></label>`).join('');
 $('#premiseList').innerHTML=checks(state.premissas,'premise');
 $('#excludeList').innerHTML=checks(state.naoIncluso,'exclude');
 $('#investList').innerHTML=state.investimento.map((it,i)=>`<div class="invest-row"><input placeholder="Descrição" value="${esc(it.d)}" data-inv-d="${i}"><input type="number" min="0" step="any" value="${it.q}" data-inv-q="${i}"><input type="number" min="0" step="0.01" value="${it.v}" data-inv-v="${i}"><button class="btn icon" data-del-inv="${i}">×</button></div>`).join('');
 bindDynamic();renderDoc()}
function bindDynamic(){
 $$('[data-scope]').forEach(el=>el.oninput=()=>{state.escopo[el.dataset.scope]=el.value;renderDoc()});
 $$('[data-up]').forEach(b=>b.onclick=()=>move(+b.dataset.up,-1));
 $$('[data-down]').forEach(b=>b.onclick=()=>move(+b.dataset.down,1));
 $$('[data-del-scope]').forEach(b=>b.onclick=()=>{state.escopo.splice(b.dataset.delScope,1);renderForm()});
 $$('[data-premise]').forEach(el=>el.onchange=()=>{state.premissas[el.dataset.premise][1]=el.checked?1:0;renderDoc()});
 $$('[data-exclude]').forEach(el=>el.onchange=()=>{state.naoIncluso[el.dataset.exclude][1]=el.checked?1:0;renderDoc()});
 $$('[data-del-premise]').forEach(b=>b.onclick=()=>{state.premissas.splice(b.dataset.delPremise,1);renderForm()});
 $$('[data-del-exclude]').forEach(b=>b.onclick=()=>{state.naoIncluso.splice(b.dataset.delExclude,1);renderForm()});
 $$('[data-inv-d]').forEach(el=>el.oninput=()=>{state.investimento[el.dataset.invD].d=el.value;renderDoc()});
 $$('[data-inv-q]').forEach(el=>el.oninput=()=>{state.investimento[el.dataset.invQ].q=Number(el.value);renderDoc()});
 $$('[data-inv-v]').forEach(el=>el.oninput=()=>{state.investimento[el.dataset.invV].v=Number(el.value);renderDoc()});
 $$('[data-del-inv]').forEach(b=>b.onclick=()=>{state.investimento.splice(b.dataset.delInv,1);renderForm()})}
function move(i,dir){const j=i+dir;if(j<0||j>=state.escopo.length)return;[state.escopo[i],state.escopo[j]]=[state.escopo[j],state.escopo[i]];renderForm()}
function list(arr,ordered){const items=arr.filter(x=>x&&x.trim());return items.length?`<${ordered?'ol':'ul'}>${items.map(x=>`<li>${esc(x)}</li>`).join('')}</${ordered?'ol':'ul'}>`:'<p>—</p>'}
function fotos(){const l=state.imagens||[];return l.length?`<h4>Imagens de referência</h4><div class="fotos">${l.map(f=>`<figure><img src="${esc(f.src)}" alt=""><figcaption>${esc(f.legenda)}</figcaption></figure>`).join('')}</div>`:''}
function renderDoc(){collect();const t=total();$('#formTotal').textContent=money(t);
 $('#doc').innerHTML=`
 <div class="doc-head"><div><div class="doc-logo">STTIPPE<span>ENGENHARIA</span></div><div class="doc-slogan">Engenharia mecânica | Ferramentaria | Moldes | Projetos industriais<br>Soluções técnicas para um futuro mais eficiente</div></div>
 <div class="doc-meta">ORÇAMENTO Nº<br><b>${esc(state.numero)}</b><br><br>DATA<br><b>${fmtDate(state.data)}</b><br><br>VALIDADE<br><b>${esc(state.validade)} dias</b></div></div>
 <h1>PROPOSTA TÉCNICO-COMERCIAL</h1><div class="sub">Soluções em engenharia para a sua indústria · Experiência · Precisão · Resultados</div>
 <h4>Dados do cliente</h4><div class="kv">
 <div><b>Cliente:</b> ${esc(state.cliente)}</div><div><b>Código do molde:</b> ${esc(state.codMolde)}</div>
 <div><b>A/C:</b> ${esc(state.ac)}</div><div><b>Código da peça:</b> ${esc(state.codPeca)}</div>
 <div><b>Projeto/serviço:</b> ${esc(state.projeto)}</div><div><b>Equipamento/máquina:</b> ${esc(state.maquina)}</div>
 <div></div><div><b>Quantidade:</b> ${esc(state.quantidade)} · <b>Revisão:</b> ${esc(state.revisao)}</div>
 <div></div><div><b>Referência técnica:</b> ${esc(state.referencia)}</div></div>
 <div class="two"><div><h4>Objeto do orçamento</h4><p>${esc(state.objeto)}</p></div>
 <div><h4>Escopo técnico</h4>${list(state.escopo,true)}</div></div>
 <div class="two"><div><h4>Premissas técnicas</h4>${list(state.premissas.filter(p=>p[1]).map(p=>p[0]))}</div>
 <div><h4>Prazo de execução</h4><ul>${state.prazoLevantamento?`<li><b>${esc(state.prazoLevantamento)} dias corridos</b> com o molde em nossa ferramentaria para levantamento de dimensões.</li>`:''}${state.prazoExecucao?`<li><b>${esc(state.prazoExecucao)} dias corridos</b> para execução, montagem e ajustes finais.</li>`:''}</ul><p>${esc(state.prazoTexto)}</p></div></div>
 ${fotos()}
 <h4>Investimento</h4><table><thead><tr><th>Descrição</th><th class="num">Qtd.</th><th class="num">Valor unitário</th><th class="num">Valor total</th></tr></thead>
 <tbody>${state.investimento.map(i=>`<tr><td>${esc(i.d)}</td><td class="num">${esc(i.q)}</td><td class="num">${money(i.v)}</td><td class="num">${money(i.q*i.v)}</td></tr>`).join('')}</tbody></table>
 <div class="grand"><span>VALOR TOTAL DO INVESTIMENTO</span><b>${money(t)}</b></div><div class="extenso">(${extenso(t)})</div>
 <div class="two"><div><h4>Condições comerciais</h4><div class="kv" style="grid-template-columns:1fr">
 <div><b>Forma de pagamento:</b> ${esc(state.pagamento)}</div><div><b>Validade da proposta:</b> ${esc(state.validade)} dias</div>
 <div><b>Impostos:</b> ${esc(state.impostos)}</div><div><b>Frete/transporte:</b> ${esc(state.frete)}</div></div>
 <h4>Observações técnicas</h4>${list(state.observacoes.split('\n'))}</div>
 <div><h4>Garantia</h4><p>Garantia de <b>${esc(state.garantia)} meses</b>, conforme a natureza do serviço e desde que respeitadas as condições normais de operação.</p>
 <h4>Não está incluso no escopo</h4>${list(state.naoIncluso.filter(p=>p[1]).map(p=>p[0]))}</div></div>
 <h4>Aceite do orçamento</h4><div class="accept"><div>Cliente</div><div>Responsável</div><div>Data</div><div>Assinatura</div></div>
 <div class="doc-foot"><span><b>STTIPPE ENGENHARIA</b><br>Mais do que soluções, parceria para o seu crescimento.</span><span>Engenharia que entrega · Qualidade que gera confiança</span></div>`}
function saved(){try{return JSON.parse(localStorage.getItem('sttippe-orcamentos')||'[]')}catch{return[]}}
function persist(list){try{localStorage.setItem('sttippe-orcamentos',JSON.stringify(list))}catch(e){alert('Sem espaço no navegador. Exporte um backup e exclua orçamentos antigos.');throw e}}
function save(){collect();const list=saved(),i=list.findIndex(x=>x.id===state.id);if(i>=0)list[i]=structuredClone(state);else list.unshift(structuredClone(state));persist(list);toast('Orçamento salvo')}
function nextNumber(){const list=saved();const nums=list.map(x=>parseInt(String(x.numero).split('-').pop())||0);const n=Math.max(0,...nums)+1;return `${new Date().getFullYear()}-${String(n).padStart(4,'0')}`}
function renderSaved(){const list=saved();$('#savedList').innerHTML=list.length?list.map(x=>`<div class="saved"><div><b>${esc(x.numero)} — ${esc(x.cliente)}</b><small>${esc(x.projeto)} · ${fmtDate(x.data)}</small></div><span><button class="btn small" data-open="${x.id}">Abrir</button> <button class="btn small" data-dup="${x.id}">Duplicar</button> <button class="btn small" data-del="${x.id}">Excluir</button></span></div>`).join(''):'<p>Nenhum orçamento salvo ainda.</p>';
 $$('[data-open]').forEach(b=>b.onclick=()=>{state=structuredClone(saved().find(x=>x.id==b.dataset.open));renderForm();$('#savedDialog').close();toast('Orçamento aberto')});
 $$('[data-dup]').forEach(b=>b.onclick=()=>{const c=structuredClone(saved().find(x=>x.id==b.dataset.dup));c.id=Date.now();c.numero=nextNumber();c.data=hoje();const l=saved();l.unshift(c);persist(l);renderSaved();toast('Duplicado como '+c.numero)});
 $$('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Excluir este orçamento salvo?')){persist(saved().filter(x=>x.id!=b.dataset.del));renderSaved()}})}
state=defaultState();
$('#scopeChips').innerHTML=scopeSuggestions.map(s=>`<button class="chip">+ ${esc(s)}</button>`).join('');
$$('#scopeChips .chip').forEach((c,i)=>c.onclick=()=>{state.escopo.push(scopeSuggestions[i]);renderForm()});
$$('[data-f]').forEach(el=>el.addEventListener('input',renderDoc));
$('#templateSelect').onchange=e=>{if(templates[e.target.value]){state.objeto=templates[e.target.value];renderForm()}};
$('#addScope').onclick=()=>{state.escopo.push('');renderForm()};
$('#addInvest').onclick=()=>{state.investimento.push({d:'',q:1,v:0});renderForm()};
$('#addPremise').onclick=()=>{const v=$('#newPremise').value.trim();if(v){state.premissas.push([v,1]);$('#newPremise').value='';renderForm()}};
$('#addExclude').onclick=()=>{const v=$('#newExclude').value.trim();if(v){state.naoIncluso.push([v,1]);$('#newExclude').value='';renderForm()}};
$('#btnPrint').onclick=()=>{collect();window.print()};
$('#btnSave').onclick=save;
$('#btnList').onclick=()=>{renderSaved();$('#savedDialog').showModal()};
$('#closeDialog').onclick=()=>$('#savedDialog').close();
$('#btnNew').onclick=()=>{state=defaultState();state.numero=nextNumber();state.cliente='';state.projeto='';renderForm();toast('Novo orçamento '+state.numero)};
$('#btnClear').onclick=()=>{if(confirm('Limpar o formulário?')){state=defaultState();state.numero=nextNumber();Object.keys(state).forEach(k=>{if(k!=='numero'&&typeof state[k]==='string')state[k]=''});state.data=hoje();state.validade=30;state.escopo=[];state.investimento=[];state.observacoes='';renderForm()}};
$('#btnExport').onclick=()=>{collect();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download=`orcamento-${state.numero}.json`;a.click();URL.revokeObjectURL(a.href)};
$('#importFile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{state={...defaultState(),...JSON.parse(t)};renderForm();toast('Orçamento importado')}catch{alert('Arquivo JSON inválido')}})};
renderForm();
