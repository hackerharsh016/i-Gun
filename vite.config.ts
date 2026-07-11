import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'
import os from 'os'
import { WebSocketServer } from 'ws'

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

function iGunWSServer() {
  return {
    name: 'igun-ws-server',
    configureServer(server: any) {
      if (!server.httpServer) return;

      // Fix for Node.js 22.21.0 http2 regression with WebSockets
      if (typeof server.httpServer.shouldUpgradeCallback !== 'function') {
        server.httpServer.shouldUpgradeCallback = () => true;
      }

      const wss = new WebSocketServer({ noServer: true });
      const sessions = new Map();

      server.httpServer.on('upgrade', (request: any, socket: any, head: any) => {
        if (request.url === '/igun') {
          wss.handleUpgrade(request, socket, head, (ws) => {
            wss.emit('connection', ws, request);
          });
        }
      });

      wss.on('connection', (ws: any, _req: any) => {
        ws.on('message', (message: any) => {
          let data;
          try {
            data = JSON.parse(message);
          } catch (e) { return; }

          const { type, sessionId, role, payload } = data;

          if (type === 'INIT') {
            if (!sessions.has(sessionId)) {
              sessions.set(sessionId, { host: null, controller: null });
            }
            const session = sessions.get(sessionId);

            if (role === 'host') {
              session.host = ws;
              if (session.controller) {
                ws.send(JSON.stringify({ type: 'CONTROLLER_CONNECTED' }));
              }
            } else if (role === 'controller') {
              session.controller = ws;
              if (session.host) {
                session.host.send(JSON.stringify({ type: 'CONTROLLER_CONNECTED' }));
              }
            }
            ws.sessionId = sessionId;
            ws.role = role;
            ws.send(JSON.stringify({ type: 'INIT_SUCCESS' }));
          } 
          else if (type === 'STATE_UPDATE') {
            if (ws.role === 'controller') {
              const session = sessions.get(ws.sessionId);
              if (session && session.host) {
                session.host.send(JSON.stringify({ type: 'STATE_UPDATE', payload }));
              }
            }
          }
          else if (type === 'HAPTIC_EVENT') {
            if (ws.role === 'host') {
              const session = sessions.get(ws.sessionId);
              if (session && session.controller) {
                session.controller.send(JSON.stringify({ type: 'HAPTIC_EVENT', payload }));
              }
            }
          }
        });

        ws.on('close', () => {
          if (ws.sessionId) {
            const session = sessions.get(ws.sessionId);
            if (session) {
              if (ws.role === 'host') {
                session.host = null;
                if (session.controller) {
                  session.controller.send(JSON.stringify({ type: 'HOST_DISCONNECTED' }));
                }
              } else if (ws.role === 'controller') {
                session.controller = null;
                if (session.host) {
                  session.host.send(JSON.stringify({ type: 'CONTROLLER_DISCONNECTED' }));
                }
              }
              if (!session.host && !session.controller) {
                sessions.delete(ws.sessionId);
              }
            }
          }
        });
      });
    }
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), basicSsl(), iGunWSServer()],
  define: {
    '__LOCAL_IP__': JSON.stringify(getLocalIp()),
  },
  server: {
    host: true,
  }
})
