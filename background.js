let worker = null;
let currentFen = null;
let intervalId = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'START') {
    start();
  }
  if (message.type === 'STOP') {
    stop();
  }
});

function start() {
  if (worker) return;
  
  worker = new Worker(chrome.runtime.getURL('engine/stockfish.js'));
  
  worker.onmessage = (e) => {
    const line = e.data;
    if (typeof line === 'string' && line.startsWith('bestmove')) {
      const move = line.split(' ')[1];
      chrome.runtime.sendMessage({ type: 'RESULT', move: move, from: move.substring(0,2), to: move.substring(2,4) });
    }
  };
  
  chrome.tabs.query({ url: 'https://www.chess.com/*' }, (tabs) => {
    if (!tabs.length) return;
    
    intervalId = setInterval(() => {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_FEN' }, (res) => {
        if (chrome.runtime.lastError || !res || !res.fen) return;
        if (res.fen !== currentFen) {
          currentFen = res.fen;
          worker.postMessage('position fen ' + res.fen);
          worker.postMessage('go depth 12');
        }
      });
    }, 2000);
  });
}

function stop() {
  if (intervalId) { clearInterval(intervalId); intervalId = null; }
  if (worker) { worker.terminate(); worker = null; }
  currentFen = null;
}
