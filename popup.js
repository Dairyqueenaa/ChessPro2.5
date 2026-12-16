const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const bestMoveEl = document.getElementById('bestMove');
const arrowSvg = document.getElementById('arrow');

const board = document.getElementById('board');
for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 8; col++) {
    const sq = document.createElement('div');
    sq.className = 'square ' + ((row + col) % 2 === 0 ? 'white' : 'black');
    board.appendChild(sq);
  }
}

startBtn.addEventListener('click', () => {
  chrome.tabs.query({ url: 'https://www.chess.com/*' }, (tabs) => {
    if (tabs.length) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'START' });
    }
  });
  startBtn.style.display = 'none';
  stopBtn.style.display = 'inline-block';
  bestMoveEl.textContent = '...';
});

stopBtn.addEventListener('click', () => {
  chrome.tabs.query({ url: 'https://www.chess.com/*' }, (tabs) => {
    if (tabs.length) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'STOP' });
    }
  });
  startBtn.style.display = 'inline-block';
  stopBtn.style.display = 'none';
  bestMoveEl.textContent = '---';
  arrowSvg.innerHTML = '';
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'RESULT') {
    bestMoveEl.textContent = msg.move;
    const arrow = drawArrow(msg.from, msg.to);
    arrowSvg.innerHTML = arrow;
  }
});

function drawArrow(from, to) {
  const sqSize = 40;
  const fromCol = from.charCodeAt(0) - 97;
  const fromRow = 8 - parseInt(from[1]);
  const toCol = to.charCodeAt(0) - 97;
  const toRow = 8 - parseInt(to[1]);
  const x1 = fromCol * sqSize + 20;
  const y1 = fromRow * sqSize + 20;
  const x2 = toCol * sqSize + 20;
  const y2 = toRow * sqSize + 20;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#00d4ff" stroke-width="4" stroke-linecap="round"/>`;
}
