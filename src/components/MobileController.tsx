import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as THREE from 'three';

// Global audio context for haptic sound fallback on iOS
let audioCtx: AudioContext | null = null;

function playGunshot() {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.type = 'square';
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
  
  gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 0.2);
}

export const MobileController: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  const [status, setStatus] = useState('waiting_for_permission');
  const [ws, setWs] = useState<WebSocket | null>(null);

  const joystickRef = useRef<{ active: boolean; startX: number; startY: number }>({
    active: false,
    startX: 0,
    startY: 0
  });
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
  const lastShootTime = useRef(0);

  const startController = async () => {
    // Initialize audio context on user interaction
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        const motionState = await (DeviceMotionEvent as any).requestPermission();
        if (permissionState === 'granted' && motionState === 'granted') {
          initWebSocket();
        } else {
          setStatus('permission_denied');
        }
      } catch (e) {
        setStatus('permission_error');
      }
    } else {
      initWebSocket();
    }
  };

  const initWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}/igun`);
    setWs(socket);

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'INIT',
        sessionId: sessionId,
        role: 'controller'
      }));
      setStatus('connected');
    };

    const euler = new THREE.Euler();
    const quaternion = new THREE.Quaternion();
    const _zee = new THREE.Vector3(0, 0, 1);
    const _q0 = new THREE.Quaternion();
    
    // Pistol Grip Offset:
    // Screen faces Left (Phone +Z maps to Camera -X)
    // Back faces Right (Phone -Z maps to Camera +X)
    // Top faces Forward (Phone +Y maps to Camera -Z)
    const m = new THREE.Matrix4().set(
       0, 1,  0, 0,
       0, 0, -1, 0,
      -1, 0,  0, 0,
       0, 0,  0, 1
    );
    const _q1 = new THREE.Quaternion().setFromRotationMatrix(m);

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (socket.readyState !== WebSocket.OPEN) return;

      let alpha = event.alpha ? THREE.MathUtils.degToRad(event.alpha) : 0;
      let beta = event.beta ? THREE.MathUtils.degToRad(event.beta) : 0;
      let gamma = event.gamma ? THREE.MathUtils.degToRad(event.gamma) : 0;
      let orient = window.orientation ? THREE.MathUtils.degToRad(window.orientation as number) : 0;

      euler.set(beta, alpha, -gamma, 'YXZ');
      quaternion.setFromEuler(euler);
      quaternion.multiply(_q1);
      quaternion.multiply(_q0.setFromAxisAngle(_zee, -orient));

      socket.send(JSON.stringify({
        type: 'STATE_UPDATE',
        payload: {
          q: [quaternion.x, quaternion.y, quaternion.z, quaternion.w]
        }
      }));
    };

    const handleMotion = (event: DeviceMotionEvent) => {
      if (socket.readyState !== WebSocket.OPEN) return;

      const acc = event.acceleration;
      if (acc && acc.x !== null && acc.y !== null && acc.z !== null) {
        const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
        
        const now = Date.now();
        if (magnitude > 15 && now - lastShootTime.current > 250) {
          socket.send(JSON.stringify({ type: 'STATE_UPDATE', payload: { g: ['shoot'] } }));
          playGunshot(); // Procedural audio for haptic feedback
          lastShootTime.current = now;
        }
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    window.addEventListener('devicemotion', handleMotion);

    socket.onclose = () => {
      setStatus('disconnected');
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('devicemotion', handleMotion);
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    joystickRef.current = { active: true, startX: e.clientX, startY: e.clientY };
    setJoystickPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (joystickRef.current.active) {
      const dx = e.clientX - joystickRef.current.startX;
      const dy = e.clientY - joystickRef.current.startY;
      const maxRadius = 60; // Increased radius for better control
      const distance = Math.min(Math.hypot(dx, dy), maxRadius);
      const angle = Math.atan2(dy, dx);
      
      const limitedX = Math.cos(angle) * distance;
      const limitedY = Math.sin(angle) * distance;

      setJoystickPos({
        x: joystickRef.current.startX + limitedX,
        y: joystickRef.current.startY + limitedY
      });

      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'STATE_UPDATE',
          payload: { v: [limitedX / maxRadius, limitedY / maxRadius] }
        }));
      }
    }
  };

  const handlePointerUp = () => {
    if (joystickRef.current.active) {
      joystickRef.current.active = false;
      setJoystickPos({ x: 0, y: 0 });
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'STATE_UPDATE',
          payload: { v: [0, 0] }
        }));
      }
    }
  };

  if (status === 'waiting_for_permission') {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-neutral-900 text-white p-6 text-center">
        <h2 className="text-3xl font-black mb-4">iGUN CONTROLLER</h2>
        <p className="text-neutral-400 mb-12">Hold your phone flat like a gun, pointing top edge forward.</p>
        <button onClick={startController} className="px-10 py-6 bg-cyan-500 rounded-2xl text-2xl font-bold shadow-[0_0_30px_rgba(6,182,212,0.5)] active:scale-95 transition-all">
          TAP TO CONNECT
        </button>
      </div>
    );
  }

  if (status === 'permission_denied' || status === 'permission_error') {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-900 text-red-500 font-bold p-8 text-center">
        Motion permission denied. Please reload and allow access to motion sensors to play.
      </div>
    );
  }

  return (
    <div 
      className="relative flex items-center justify-center w-screen h-screen bg-neutral-900 text-white select-none touch-none overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center opacity-50 text-sm font-mono pointer-events-none">
        <span className="text-green-400">● Connected</span>
        <span>ID: {sessionId}</span>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center pointer-events-none">
        <span className="text-3xl font-bold text-red-500 mb-4">JERK TO SHOOT</span>
        <span className="text-xl font-bold text-cyan-400">TOUCH ANYWHERE TO MOVE</span>
      </div>

      {joystickRef.current.active && (
        <div 
          className="absolute w-32 h-32 rounded-full border-2 border-white/30 bg-white/10 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
          style={{ left: joystickRef.current.startX, top: joystickRef.current.startY }}
        >
          <div 
            className="absolute w-16 h-16 rounded-full bg-white/50 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
            style={{ 
              left: 64 + (joystickPos.x - joystickRef.current.startX), 
              top: 64 + (joystickPos.y - joystickRef.current.startY) 
            }}
          />
        </div>
      )}
    </div>
  );
};
