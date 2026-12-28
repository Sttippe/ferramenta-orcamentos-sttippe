// Integração com o site: solicitação de orçamento chega pela URL e pré-preenche a proposta.
(function () {
  const p = new URLSearchParams(location.search);
  if (p.get('origem') !== 'site') return;
  const get = k => (p.get(k) || '').trim();
  const tipo = get('tipo').toLowerCase();
  const mapaTipo = {
    sopro: 'sopro', 'molde de sopro': 'sopro',
    injecao: 'injecao', 'injeção': 'injecao', 'molde de injeção': 'injecao', 'molde de injecao': 'injecao',
    pet: 'sopro', 'molde pet': 'sopro',
    modificacao: 'modificacao', 'modificação': 'modificacao', 'modificação de molde': 'modificacao',
    manutencao: 'manutencao', 'manutenção': 'manutencao', 'manutenção de molde': 'manutencao',
    produto: 'produto', 'desenvolvimento de produto': 'produto'
  };
  const rotuloTipo = { sopro: 'Molde de sopro', injecao: 'Molde de injeção', modificacao: 'Modificação de molde', manutencao: 'Manutenção de molde', produto: 'Desenvolvimento de produto' };

  state = defaultState();
  state.id = Date.now();
  state.numero = nextNumber();
  state.data = hoje();
  state.cliente = get('cliente');
  const contato = get('contato');
  state.telefone = contato.includes('@') ? '' : contato;
  state.email = contato.includes('@') ? contato : '';
  state.ac = '';
  const chaveTipo = mapaTipo[tipo] || '';
  state.projeto = [rotuloTipo[chaveTipo] || get('tipo'), get('peca')].filter(Boolean).join(' — ');
  state.codMolde = 'A DEFINIR';
  state.codPeca = get('peca');
  state.maquina = 'A DEFINIR';
  state.quantidade = get('cavidades') ? get('cavidades') + ' cavidade(s)' : '01';
  state.revisao = 'A DEFINIR';
  state.referencia = 'Conforme amostra / desenho';
  if (chaveTipo && templates[chaveTipo]) state.objeto = templates[chaveTipo];
  state.escopo = [];
  state.investimento = [{ d: '', q: 1, v: 0 }];
  state.imagens = [];
  const prazoDias = parseInt(get('prazo'), 10);
  if (!isNaN(prazoDias) && prazoDias > 0) state.prazoExecucao = prazoDias;
  const detalhes = [
    get('tipo') && 'Tipo solicitado: ' + get('tipo'),
    get('peca') && 'Peça/produto: ' + get('peca'),
    get('material') && 'Material: ' + get('material'),
    get('cavidades') && 'Cavidades: ' + get('cavidades'),
    get('prazo') && 'Prazo desejado pelo cliente: ' + get('prazo'),
    get('descricao') && 'Descrição do cliente: ' + get('descricao')
  ].filter(Boolean).join('\n');
  state.observacoes = 'Solicitação recebida pelo site.\n' + detalhes + '\n\nEste orçamento considera as informações fornecidas pelo cliente.\nQuaisquer alterações no escopo poderão impactar prazo e valor.';

  const aviso = document.querySelector('.notice');
  if (aviso) aviso.innerHTML = '<strong>Solicitação recebida pelo site</strong> — dados pré-preenchidos. Confira as informações e complete escopo e valores antes de enviar a proposta.';
  renderForm();
  if (typeof autosave === 'function') autosave();
  history.replaceState(null, '', location.pathname);
  toast('Solicitação do site carregada');
})();
