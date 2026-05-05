const port = Number(process.env.PORT) || 8080;

Bun.serve({
  port,
  hostname: "0.0.0.0", // critical — must bind to 0.0.0.0, not localhost
  fetch(req, server) {
    const url = new URL(req.url);

    // Health check (Render & Fly both ping this)
    if (url.pathname === "/healthz") {
      return new Response("ok");
    }

    // Upgrade HTTP to WS
    if (server.upgrade(req)) return;
    return new Response("WebSocket server", { status: 200 });
  },
  websocket: {
    open(ws) {
      console.log("client connected");
      ws.subscribe("room");
    },
    message(ws, msg) {
      // echo + broadcast example
      server.publish("room", `echo: ${msg}`);
    },
    close(ws) {
      console.log("client disconnected");
    },
  },
});

console.log(`WS server listening on :${port}`);