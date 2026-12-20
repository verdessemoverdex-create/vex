// Conexão em tempo real com o servidor. Reconecta sozinha se cair.
// A sessão vai no cookie httpOnly: nenhum token fica no JavaScript.

export function createSocket(handlers) {
  let ws;
  let closedByUs = false;
  let retry = 0;
  let timer;

  const url = () => `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;

  function open() {
    handlers.onStatus?.('connecting');
    ws = new WebSocket(url());
    ws.onopen = () => {
      retry = 0;
      handlers.onStatus?.('online');
    };
    ws.onmessage = (e) => {
      let msg;
      try { msg = JSON.parse(e.data); } catch { return; }
      handlers.onMessage?.(msg);
    };
    ws.onclose = (e) => {
      handlers.onStatus?.(e.code === 4000 ? 'replaced' : 'offline');
      if (closedByUs || e.code === 4000) return;
      const wait = Math.min(10000, 500 * 2 ** retry++);
      timer = setTimeout(open, wait);
    };
  }

  open();

  return {
    send(msg) {
      if (ws?.readyState === 1) ws.send(JSON.stringify(msg));
    },
    close() {
      closedByUs = true;
      clearTimeout(timer);
      ws?.close();
    },
  };
}
