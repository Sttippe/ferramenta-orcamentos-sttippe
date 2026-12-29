# STTIPPE Engenharia — Gerador de Orçamentos

Ferramenta para gerar propostas técnico-comerciais profissionais sem elaborar prompt em IA: é só preencher o formulário e a prévia A4 atualiza ao vivo.

## Como usar
1. Abra `index.html` no navegador (ou pelo Live Server no VS Code).
2. Preencha identificação, cliente e projeto.
3. Escolha um modelo de objeto (sopro, injeção, modificação, manutenção ou desenvolvimento) e ajuste o texto se quiser.
4. Monte o escopo clicando nas sugestões ou adicionando itens; reordene com as setas.
5. Marque as premissas e o que não está incluso.
6. Lance os itens de investimento; o total e o valor por extenso calculam sozinhos.
7. Clique **Imprimir / Salvar PDF** e escolha "Salvar como PDF" no navegador.
8. **Salvar rascunho** guarda no navegador; em **Orçamentos salvos** dá para abrir, duplicar e excluir. Também exporta/importa JSON para backup ou trocar de computador.

## Publicar no GitHub Pages
Suba a pasta para um repositório e ative Settings → Pages → Branch `main`. Os rascunhos ficam no navegador de quem usa (IndexedDB), então cada computador tem sua lista; use Exportar JSON para backup.

## Também faz
- Salva sozinho o que está na tela.
- Aceita até 6 imagens com legenda, que aparecem na proposta.
- Envia um resumo pelo WhatsApp (anexe o PDF na conversa).
- Guarda a situação de cada orçamento salvo.

## Banco de dados
IndexedDB, no próprio navegador (`db.js`): orçamentos, clientes e catálogo de serviços. Use **Baixar backup** com frequência.

## Stack
HTML, CSS e JavaScript puro, sem build. Dados de exemplo são fictícios.

## Integração com o site
Abrindo com parâmetros na URL (`?origem=site&cliente=...&contato=...&tipo=...&peca=...&material=...&cavidades=...&prazo=...&descricao=...`), a ferramenta pré-preenche a proposta com a solicitação do site, limpa os valores de exemplo e mostra o aviso "Solicitação recebida pelo site". É o botão "Abrir na ferramenta de orçamentos" do formulário do site STTIPPE Engenharia.

## Pedidos do site (Supabase)

Botão **Pedidos do site** no topo: login com e-mail/senha do Supabase Auth e lista os pedidos gravados pelo formulário do site, do mais novo para o mais velho. **Abrir no orçamento** pré-preenche a proposta com os dados do pedido; **Marcar como atendido** atualiza o status. O token fica só na sessão do navegador (`pedidos.js`).
