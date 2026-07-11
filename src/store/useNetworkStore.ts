import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { ControllerState } from './ControllerState';
import * as THREE from 'three';

interface NetworkState {
  sessionId: string;
  status: 'disconnected' | 'connecting' | 'host_connected' | 'controller_connected';
  ping: number;
  battery: number;
  connect: () => void;
  disconnect: () => void;
  sendHaptic: (pattern: string) => void;
}

let ws: WebSocket | null = null;
const sessionKey = 'igun_session_id';

export const useNetworkStore = create<NetworkState>((set, get) => {
  let initialSessionId = localStorage.getItem(sessionKey);
  if (!initialSessionId) {
    initialSessionId = uuidv4().substring(0, 8);
    localStorage.setItem(sessionKey, initialSessionId);
  }

  return {
    sessionId: initialSessionId,
    status: 'disconnected',
    ping: 0,
    battery: 100,

    connect: () => {
      const { sessionId, status } = get();
      if (status !== 'disconnected') return;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/igun`;
      ws = new WebSocket(wsUrl);

      set({ status: 'connecting' });

      ws.onopen = () => {
        ws?.send(JSON.stringify({
          type: 'INIT',
          sessionId: sessionId,
          role: 'host'
        }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'INIT_SUCCESS') {
          set({ status: 'host_connected' });
        } else if (data.type === 'CONTROLLER_CONNECTED') {
          set({ status: 'controller_connected' });
        } else if (data.type === 'CONTROLLER_DISCONNECTED') {
          set({ status: 'host_connected' });
        } else if (data.type === 'STATE_UPDATE') {
          const payload = data.payload;
          if (payload.q) {
            ControllerState.quaternion.set(payload.q[0], payload.q[1], payload.q[2], payload.q[3]);
          }
          if (payload.yaw !== undefined && payload.pitch !== undefined) {
            const euler = new THREE.Euler(payload.pitch, payload.yaw, 0, 'YXZ');
            ControllerState.quaternion.setFromEuler(euler);
          }
          if (payload.v) {
            ControllerState.velocity.set(payload.v[0], payload.v[1]);
          }
          if (payload.g) {
            payload.g.forEach((gesture: string) => {
              if (!ControllerState.gestures.includes(gesture)) {
                ControllerState.gestures.push(gesture);
              }
            });
          }
        }
      };

      ws.onclose = () => {
        set({ status: 'disconnected' });

        setTimeout(() => get().connect(), 2000);
      };
    },

    disconnect: () => {
      if (ws) {
        ws.onclose = null;
        ws.close();
        ws = null;
      }
      set({ status: 'disconnected' });
    },

    sendHaptic: (pattern) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'HAPTIC_EVENT',
          payload: { pattern }
        }));
      }
    }
  };
});
