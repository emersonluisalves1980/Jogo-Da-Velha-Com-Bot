/*
  Bot para Jogo da Velha (sem alterar script.js)

  Objetivo:
  - Adicionar um "oponente" simples que jogue automaticamente após o humano.
  - Reutilizar o estado e as funções globais já definidas em script.js (board, player, gameOver, cells, WINS).
  - Não modificar o arquivo script.js; apenas reagir aos eventos que já ocorrem.

  Estratégia do bot (símbolo "O"):
  1) Se puder vencer nesta jogada, vence.
  2) Se o humano (X) puder vencer na próxima, bloqueia.
  3) Centro.
  4) Cantos.
  5) Laterais.

  Observação:
  - Vamos disparar a jogada do bot logo após a jogada do humano,
    usando um pequeno setTimeout para garantir que script.js finalize a atualização do estado.
*/

// --- Configuração do Bot ---
const BOT_SYMBOL = "O";       // Bot joga com O
const HUMAN_SYMBOL = "X";     // Humano joga com X
const BOT_DELAY_MS = 120;     // Pequeno atraso para "parecer natural" e evitar conflitos de evento

/*
  getEmptyIndices(state)
  - Devolve um array com os índices (0..8) que estão livres (null) no tabuleiro informado.
  - Mantida pura para facilitar testes.
*/
function getEmptyIndices(state) {
  const empties = [];
  for (let i = 0; i < state.length; i++) {
    if (state[i] === null) empties.push(i);
  }
  return empties;
}

/*
  findWinningMove(state, symbol)
  - Procura uma jogada que complete 3 em linha para "symbol".
  - Se existir, retorna o índice dessa jogada; caso contrário, retorna null.
  - Usa as combinações definidas em WINS (do script.js).
*/
function findWinningMove(state, symbol) {
  for (const combo of WINS) {
    const [a, b, c] = combo;
    const line = [state[a], state[b], state[c]];
    // Conta quantas casas são do 'symbol' e se há exatamente 1 vazia
    const countSymbol = line.filter(v => v === symbol).length;
    const emptiesInLine = [a, b, c].filter(idx => state[idx] === null);

    if (countSymbol === 2 && emptiesInLine.length === 1) {
      return emptiesInLine[0]; // posição da jogada vencedora/bloqueadora
    }
  }
  return null;
}

/*
  bestMove(state, bot = "O", human = "X")
  - Implementa a estratégia básica descrita acima.
  - Retorna o índice da jogada escolhida ou null se não houver.
  - Mantida como função pura para facilitar testes unitários.
*/
function bestMove(state, bot = BOT_SYMBOL, human = HUMAN_SYMBOL) {
  // 1) Vitória imediata
  const winNow = findWinningMove(state, bot);
  if (winNow !== null) return winNow;

  // 2) Bloqueio imediato
  const block = findWinningMove(state, human);
  if (block !== null) return block;

  // 3) Centro
  if (state[4] === null) return 4;

  // 4) Cantos
  const corners = [0, 2, 6, 8].filter(i => state[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

  // 5) Laterais
  const sides = [1, 3, 5, 7].filter(i => state[i] === null);
  if (sides.length) return sides[Math.floor(Math.random() * sides.length)];

  // Nenhuma jogada possível
  return null;
}

/*
  botPlayIfNeeded()
  - Executa uma jogada do bot no tabuleiro real (usando as variáveis globais do script.js),
    clicando programaticamente na célula escolhida.
  - Respeita as regras: só joga se for a vez do "O" e se o jogo não acabou.
*/
function botPlayIfNeeded() {
  // Garantia: só joga quando for a vez do BOT e o jogo estiver ativo
  if (typeof gameOver !== "undefined" && gameOver) return;
  if (typeof player !== "undefined" && player !== BOT_SYMBOL) return;

  // Decide a melhor jogada a partir do estado global atual
  const idx = bestMove(board, BOT_SYMBOL, HUMAN_SYMBOL);
  if (idx === null) return; // sem jogada (provavelmente acabou)

  // "Joga" clicando na célula. Isso dispara a mesma lógica do humano em script.js.
  // Assim, não precisamos duplicar regras de marcação/checagem.
  const cellBtn = cells[idx];
  if (cellBtn) cellBtn.click();
}

/*
  Integração com a UI existente (sem alterar script.js):
  - Após cada clique do humano, agendamos a jogada do bot.
  - Após "Novo jogo", garantimos que o bot só jogue quando for a sua vez (se desejarmos mudar quem começa).
  - Aqui vamos manter Humano = X começa; o bot só reage depois.
*/
(function wireBot() {
  // Após o humano clicar, deixamos o script.js atualizar o estado e então deixamos o bot jogar.
  cells.forEach(btn => {
    btn.addEventListener("click", () => {
      setTimeout(botPlayIfNeeded, BOT_DELAY_MS);
    });
  });

  // Em um novo jogo, não forçamos jogada do bot, pois X inicia.
  // Mas se você quiser alternar quem começa, poderia verificar player === "O" e chamar botPlayIfNeeded().
  if (typeof btnNovo !== "undefined") {
    btnNovo.addEventListener("click", () => {
      // Opcional: se decidir que o bot às vezes comece, descomente:
      // setTimeout(botPlayIfNeeded, BOT_DELAY_MS);
    });
  }
})();

/*
  Expondo funções puras para testes:
  - Isso nos permite validar a inteligência do bot sem tocar na interface.
*/
window.tttBot = {
  getEmptyIndices,
  findWinningMove,
  bestMove
};
