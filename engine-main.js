chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_FEN') {
    const fen = document.querySelector('game-board')?.getAttribute('data-fen');
    sendResponse({ fen: fen || null });
  }
});
