/*
  Testes para o bot do Jogo da Velha
  - Sempre imprime PASS/FAIL no console.
  - Mantém console.assert para sinalizar falhas.
  - Mostra um resumo no final.


*/

(function runBotTestsVerbose() {
  let total = 0;
  let failed = 0;

  // Helpers de log
  function pass(msg) { console.log("✅ " + msg); }
  function fail(msg) { console.error("❌ " + msg); }
  function check(cond, msgIfPass, msgIfFail = msgIfPass) {
    total++;
    if (cond) {
      pass(msgIfPass);
    } else {
      failed++;
      // console.assert só aparece quando falha:
      console.assert(cond, "Falhou: " + msgIfFail);
      fail(msgIfFail);
    }
  }

  function group(title, fn) {
    console.group(title);
    try { fn(); } catch (err) { failed++; console.error("❌ Erro no teste:", err); }
    console.groupEnd();
  }

  console.group("TicTacToe Bot - Testes Verbosos");

  // 0) Sanidade: tttBot disponível?
  group("Sanidade", () => {
    check(typeof window.tttBot === "object", "tttBot está disponível no window");
    if (typeof window.tttBot !== "object") {
      fail("tttBot NÃO encontrado. Certifique-se de carregar bot.js depois de script.js e antes de tests.js.");
      console.groupEnd(); // fecha grupo principal
      return; // sem tttBot não adianta continuar
    }
  });

  const { getEmptyIndices, findWinningMove, bestMove } = window.tttBot;

  // 1) getEmptyIndices
  group("getEmptyIndices", () => {
    const state = [null, "X", null, "O", null, null, "X", null, "O"];
    const empties = getEmptyIndices(state);
    check(Array.isArray(empties), "retorna um array");
    check(empties.length === 5, "encontra 5 espaços vazios", "quantidade incorreta de vazios");
  });

  // 2) findWinningMove para O
  group("findWinningMove (O)", () => {
    const s = [
      "O", "O", null,
      null, null, null,
      null, null, null
    ];
    const idx = findWinningMove(s, "O");
    check(idx === 2, "sugere índice 2 para vitória de O", "não sugeriu 2 para vitória de O");
  });

  // 3) findWinningMove para X
  group("findWinningMove (X)", () => {
    const s = [
      "X", "X", null,
      null, null, null,
      null, null, null
    ];
    const idx = findWinningMove(s, "X");
    check(idx === 2, "sugere índice 2 para vitória de X", "não sugeriu 2 para vitória de X");
  });

  // 4) bestMove deve vencer quando possível
  group("bestMove - vencer agora", () => {
    const s = [
      null, "O", "O",
      null, null, null,
      null, null, null
    ];
    const idx = bestMove(s, "O", "X");
    check(idx === 0, "escolhe 0 para vitória imediata", "não escolheu 0 para vencer");
  });

  // 5) bestMove deve bloquear humano
  group("bestMove - bloquear humano", () => {
    const s = [
      "X", "X", null,
      null, null, null,
      null, null, null
    ];
    const idx = bestMove(s, "O", "X");
    check(idx === 2, "bloqueia em 2", "não bloqueou em 2");
  });

  // 6) Centro no tabuleiro vazio
  group("bestMove - centro vazio", () => {
    const empty = Array(9).fill(null);
    const idx = bestMove(empty, "O", "X");
    check(idx === 4, "escolhe centro (4) em tabuleiro vazio", "não escolheu centro em tabuleiro vazio");
  });

  // 7) Com centro ocupado pelo humano, escolher um canto
  group("bestMove - prefere canto", () => {
    const s = [
      null, null, null,
      null, "X", null,
      null, null, null
    ];
    const idx = bestMove(s, "O", "X");
    const corners = [0, 2, 6, 8];
    check(corners.includes(idx), "escolhe um canto quando centro está ocupado", "não escolheu um canto");
  });

  // 8) Sem centro e sem cantos, escolhe lateral
  group("bestMove - fallback lateral", () => {
    const s = [
      "X", null, "X",
      null, "X", null,
      "X", null, "X"
    ];
    const idx = bestMove(s, "O", "X");
    const sides = [1, 3, 5, 7].filter(i => s[i] === null);
    check(sides.includes(idx), "escolhe uma lateral quando centro/cantos indisponíveis", "não escolheu lateral");
  });

  // 9) Sem jogada possível
  group("bestMove - sem jogada", () => {
    const s = ["X","O","X","X","O","X","O","X","O"]; // cheio
    const idx = bestMove(s, "O", "X");
    check(idx === null, "retorna null quando não há jogadas", "não retornou null em tabuleiro cheio");
  });

  // Resumo
  console.group("Resumo dos testes");
  const passed = total - failed;
  console.log(`Total: ${total}`);
  console.log(`Passaram: ${passed}`);
  console.log(`Falharam: ${failed}`);
  console.groupEnd();

  console.groupEnd(); // fecha "TicTacToe Bot - Testes Verbosos"
})();

