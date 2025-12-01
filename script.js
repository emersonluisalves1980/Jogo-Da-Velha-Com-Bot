/*
  Jogo da Velha (versão simples) — Lógica em JavaScript

  Objetivo didático:
  - Mostrar como manipular o DOM (pegar elementos, ouvir cliques, alterar texto/estilos)
  - Guardar o "estado" do jogo em um array (board) e atualizar a tela a partir dele
  - Checar condições de vitória usando combinações pré-definidas de índices

  Conceitos principais:
  1) Estado do jogo: quem joga agora? quais casas já foram marcadas?
  2) Reatividade: ao clicar numa célula, atualizamos o estado e a interface
  3) Regras: após cada jogada, verificamos vitória ou empate
*/

// --- Seleção de elementos da página (DOM) ---
const statusEl = document.getElementById("status");  // texto que mostra de quem é a vez ou o resultado
const btnNovo = document.getElementById("novo");     // botão "Novo jogo"
const cells = Array.from(document.querySelectorAll(".cell")); // NodeList -> Array com as 9 células (botões)

// --- Variáveis do estado do jogo ---
// board representa o tabuleiro em memória. Cada posição (0..8) guarda:
//   null = vazio, "X" = marcado por X, "O" = marcado por O
let board = Array(9).fill(null);

// player indica quem joga agora. Começamos com "X".
let player = "X";

// gameOver indica se a partida terminou (alguém venceu ou deu empate)
// Usamos para impedir jogadas depois do fim.
let gameOver = false;

// --- Combinações vencedoras ---
// Cada subarray lista os 3 índices do board que formam uma linha/coluna/diagonal vencedora.
// Ex.: [0,1,2] = primeira linha. [0,4,8] = diagonal principal.
const WINS = [
  [0,1,2],[3,4,5],[6,7,8], // linhas
  [0,3,6],[1,4,7],[2,5,8], // colunas
  [0,4,8],[2,4,6]          // diagonais
];

// --- Associação de eventos ---
// Para cada célula, ouvimos o clique do usuário e chamamos handleClick
cells.forEach(cell => cell.addEventListener("click", handleClick));
// O botão "Novo jogo" chama a função que reinicia tudo
btnNovo.addEventListener("click", novoJogo);

/*
  handleClick(e)
  - Disparada quando o usuário clica em uma célula.
  Passos:
  1) Se o jogo já acabou, não faz nada.
  2) Descobre qual índice da célula foi clicada (0..8).
  3) Se a casa já estiver ocupada (board[i] !== null), não permite marcar de novo.
  4) Marca a casa no estado (board) e atualiza o texto do botão (DOM).
  5) Verifica se o jogador atual venceu.
  6) Se não venceu, verifica se deu empate (todas as casas preenchidas).
  7) Se não acabou, alterna o jogador (X -> O ou O -> X) e atualiza o texto de status.
*/
function handleClick(e) {
  if (gameOver) return; // não permite cliques após o fim da partida

  // dataset.i vem do HTML: <button class="cell" data-i="0"></button>
  const i = Number(e.target.dataset.i);

  // Se a posição já tem X ou O, ignoramos o clique
  if (board[i] !== null) return;

  // Registra jogada no estado (memória)
  board[i] = player;

  // Reflete a jogada na interface: coloca "X" ou "O" na célula clicada
  e.target.textContent = player;

  // Após marcar, checamos se houve vitória
  const linhaVencedora = checaVitoria(player);

  if (linhaVencedora) {
    // Se venceu:
    gameOver = true; // bloqueia novas jogadas
    statusEl.textContent = `${player} venceu!`; // mostra resultado

    // Feedback visual: destaca as 3 casas da linha vencedora (classe .win está no CSS)
    linhaVencedora.forEach(idx => cells[idx].classList.add("win"));
    return; // encerra a função
  }

  // Se ninguém venceu, checamos se todas as casas foram preenchidas (empate)
  // board.every(x => x !== null) retorna true quando não há nenhum null
  if (board.every(x => x !== null)) {
    gameOver = true;
    statusEl.textContent = "Empate!";
    return;
  }

  // Se o jogo continua, alternamos o jogador
  player = (player === "X") ? "O" : "X";
  statusEl.textContent = `Vez de: ${player}`;
}

/*
  checaVitoria(p)
  - Recebe o símbolo do jogador atual ("X" ou "O").
  - Percorre todas as combinações em WINS e verifica se alguma tem 3 casas iguais a p.
  - Se encontrar, retorna a própria combinação vencedora (ex.: [0,4,8]).
  - Se não houver vitória, retorna null.
*/
function checaVitoria(p) {
  for (const combo of WINS) {
    const [a, b, c] = combo;
    // Vitória ocorre quando as três posições do combo têm o mesmo símbolo do jogador p
    if (board[a] === p && board[b] === p && board[c] === p) {
      return combo; // achou a linha vencedora
    }
  }
  return null; // nenhuma combinação vencedora encontrada
}

/*
  novoJogo()
  - Reinicia a partida preservando a estrutura da página.
  - Zera o estado do tabuleiro, define jogador inicial como "X" e limpa mensagens/estilos.
  - Também limpa o conteúdo de cada célula na interface.
*/
function novoJogo() {
  board = Array(9).fill(null); // todas as casas vazias
  player = "X";                // X começa novamente (poderia alternar se desejado)
  gameOver = false;            // libera novas jogadas

  // Atualiza o texto de status na tela
  statusEl.textContent = `Vez de: ${player}`;

  // Limpa visual das células (texto e classe de vitória)
  cells.forEach(c => {
    c.textContent = "";
    c.classList.remove("win");
  });
}

