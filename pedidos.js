// Pedidos do site: caixa de entrada vinda do Supabase.
// Leitura só com login (Supabase Auth); a chave publicável sozinha não lê nada.
(function () {
  const SUPABASE_URL = 'https://fbltrgtrwvfqtqffdtac.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_cmCwThXr47Y0shgnyBfqOw_-lWxfg0b';
  const TOKEN_KEY = 'sttippe-pedidos-token';

  const painel = $('#pedidosPanel');
  const formLogin = $('#pedidosLogin');
  const lista = $('#pedidosLista');
  const erro = $('#pedidosErro');
  const btnAtualizar = $('#btnPedidosAtualizar');
  const btnSair = $('#btnPedidosSair');
  let pedidos = [];

  const token = () => sessionStorage.getItem(TOKEN_KEY) || '';

  function mostrarLogin(mensagem) {
    sessionStorage.removeItem(TOKEN_KEY);
    formLogin.hidden = false;
    lista.hidden = true;
    btnAtualizar.hidden = true;
    btnSair.hidden = true;
    erro.textContent = mensagem || '';
  }

  function cabecalhos() {
    return { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + token() };
  }

  async function entrar(email, senha) {
    const r = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: senha }),
    });
    const dados = await r.json().catch(() => ({}));
    if (!r.ok || !dados.access_token) {
      throw new Error(dados.error_description || dados.msg || 'E-mail ou senha incorretos.');
    }
    sessionStorage.setItem(TOKEN_KEY, dados.access_token);
  }

  async function carregar() {
    lista.innerHTML = '<p>Carregando pedidos…</p>';
    const r = await fetch(SUPABASE_URL + '/rest/v1/pedidos?order=criado_em.desc', { headers: cabecalhos() });
    if (r.status === 401 || r.status === 403) {
      mostrarLogin('Sessão expirada. Entre de novo.');
      return;
    }
    if (!r.ok) {
      lista.innerHTML = '<p>Não consegui carregar os pedidos (erro ' + r.status + '). Confira se as políticas de leitura foram liberadas no Supabase.</p>';
      return;
    }
    pedidos = await r.json();
    renderizar();
  }

  function fmtDataHora(iso) {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  function renderizar() {
    formLogin.hidden = true;
    lista.hidden = false;
    btnAtualizar.hidden = false;
    btnSair.hidden = false;
    if (!pedidos.length) {
      lista.innerHTML = '<p>Nenhum pedido chegou pelo site ainda.</p>';
      return;
    }
    lista.innerHTML = pedidos.map((p, i) => `
      <article class="pedido${p.status === 'atendido' ? ' atendido' : ''}">
        <div class="pedido-topo">
          <strong>${esc(p.nome || 'Sem nome')}</strong>
          <span class="status${p.status === 'atendido' ? ' atendido' : ''}">${esc(p.status || 'novo')}</span>
        </div>
        <small>${esc(fmtDataHora(p.criado_em))}</small>
        <p>${esc([p.tipo, p.peca].filter(Boolean).join(' — '))}</p>
        ${p.contato ? `<p>Contato: ${esc(p.contato)}</p>` : ''}
        ${p.descricao ? `<p>${esc(p.descricao)}</p>` : ''}
        <div class="pedido-acoes">
          <button class="btn small primary" data-abrir="${i}">Abrir no orçamento</button>
          ${p.status !== 'atendido' ? `<button class="btn small" data-atendido="${i}">Marcar como atendido</button>` : ''}
        </div>
      </article>`).join('');
    $$('#pedidosLista [data-abrir]').forEach(b => b.onclick = () => abrirNoOrcamento(pedidos[b.dataset.abrir]));
    $$('#pedidosLista [data-atendido]').forEach(b => b.onclick = () => marcarAtendido(pedidos[b.dataset.atendido]));
  }

  async function marcarAtendido(p) {
    const r = await fetch(SUPABASE_URL + '/rest/v1/pedidos?id=eq.' + encodeURIComponent(p.id), {
      method: 'PATCH',
      headers: { ...cabecalhos(), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ status: 'atendido' }),
    });
    if (r.status === 401 || r.status === 403) { mostrarLogin('Sessão expirada. Entre de novo.'); return; }
    if (!r.ok) { toast('Não consegui marcar como atendido'); return; }
    p.status = 'atendido';
    renderizar();
    toast('Pedido marcado como atendido');
  }

  // Mesmo pré-preenchimento do integracao.js, a partir do pedido salvo.
  function abrirNoOrcamento(p) {
    const tipo = String(p.tipo || '').toLowerCase();
    const mapaTipo = {
      sopro: 'sopro', 'molde de sopro': 'sopro',
      injecao: 'injecao', 'injeção': 'injecao', 'molde de injeção': 'injecao', 'molde de injecao': 'injecao',
      pet: 'sopro', 'molde pet': 'sopro',
      modificacao: 'modificacao', 'modificação': 'modificacao', 'modificação de molde': 'modificacao',
      'modificação / manutenção de molde': 'modificacao',
      manutencao: 'manutencao', 'manutenção': 'manutencao', 'manutenção de molde': 'manutencao',
      produto: 'produto', 'desenvolvimento de produto': 'produto',
    };
    const rotuloTipo = { sopro: 'Molde de sopro', injecao: 'Molde de injeção', modificacao: 'Modificação de molde', manutencao: 'Manutenção de molde', produto: 'Desenvolvimento de produto' };
    const chaveTipo = mapaTipo[tipo] || '';

    state = defaultState();
    state.id = Date.now();
    state.numero = nextNumber();
    state.data = hoje();
    state.cliente = p.nome || '';
    const contato = p.contato || '';
    state.telefone = contato.includes('@') ? '' : contato;
    state.email = contato.includes('@') ? contato : '';
    state.ac = '';
    state.projeto = [rotuloTipo[chaveTipo] || p.tipo, p.peca].filter(Boolean).join(' — ');
    state.codMolde = 'A DEFINIR';
    state.codPeca = p.peca || '';
    state.maquina = 'A DEFINIR';
    state.quantidade = p.cavidades ? p.cavidades + ' cavidade(s)' : '01';
    state.revisao = 'A DEFINIR';
    state.referencia = 'Conforme amostra / desenho';
    if (chaveTipo && templates[chaveTipo]) state.objeto = templates[chaveTipo];
    state.escopo = [];
    state.investimento = [{ d: '', q: 1, v: 0 }];
    state.imagens = [];
    const prazoDias = parseInt(p.prazo, 10);
    if (!isNaN(prazoDias) && prazoDias > 0) state.prazoExecucao = prazoDias;
    const detalhes = [
      p.tipo && 'Tipo solicitado: ' + p.tipo,
      p.peca && 'Peça/produto: ' + p.peca,
      p.material && 'Material: ' + p.material,
      p.cavidades && 'Cavidades: ' + p.cavidades,
      p.prazo && 'Prazo desejado pelo cliente: ' + p.prazo,
      p.descricao && 'Descrição do cliente: ' + p.descricao,
    ].filter(Boolean).join('\n');
    state.observacoes = 'Solicitação recebida pelo site.\n' + detalhes + '\n\nEste orçamento considera as informações fornecidas pelo cliente.\nQuaisquer alterações no escopo poderão impactar prazo e valor.';

    const aviso = document.querySelector('.notice');
    if (aviso) aviso.innerHTML = '<strong>Solicitação recebida pelo site</strong> — dados pré-preenchidos. Confira as informações e complete escopo e valores antes de enviar a proposta.';
    renderForm();
    if (typeof autosave === 'function') autosave();
    painel.hidden = true;
    document.body.classList.remove('ver-doc');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast('Pedido carregado no orçamento');
  }

  $('#btnPedidos').onclick = () => {
    painel.hidden = !painel.hidden;
    if (!painel.hidden) {
      painel.scrollIntoView({ behavior: 'smooth' });
      if (token()) carregar(); else mostrarLogin('');
    }
  };
  $('#btnPedidosFechar').onclick = () => { painel.hidden = true; };
  btnAtualizar.onclick = carregar;
  btnSair.onclick = () => mostrarLogin('');

  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    erro.textContent = '';
    try {
      await entrar($('#pedidosEmail').value.trim(), $('#pedidosSenha').value);
      $('#pedidosSenha').value = '';
      await carregar();
    } catch (err) {
      erro.textContent = err.message || 'Não consegui entrar. Confira e-mail e senha.';
    }
  });
})();
