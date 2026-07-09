import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useNetworkStore } from '../store/useNetworkStore';
import { Smartphone, WifiOff } from 'lucide-react';

declare const __LOCAL_IP__: string;

export const MainMenu: React.FC = () => {
  const { sessionId, status, connect } = useNetworkStore();
  const [localIp, setLocalIp] = useState(() => {
    const host = window.location.hostname;
    return (host === 'localhost' || host === '127.0.0.1') ? __LOCAL_IP__ : host;
  });

  useEffect(() => {
    connect();
  }, [connect]);

  const qrUrl = `https://${localIp}:${window.location.port}/controller?sessionId=${sessionId}`;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-900 text-white font-sans">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-neutral-900 z-0"></div>
      
      <div className="relative z-10 flex flex-col items-center max-w-md w-full bg-neutral-800/80 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/10">
        <h1 className="text-5xl font-black mb-2 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
          iGUN
        </h1>
        <p className="text-neutral-400 mb-8 text-center text-sm">
          AAA Local Multiplayer Experience
        </p>

        {status === 'disconnected' || status === 'connecting' ? (
          <div className="flex flex-col items-center space-y-4">
            <WifiOff className="w-12 h-12 text-neutral-500 animate-pulse" />
            <p className="text-neutral-300">Connecting to local server...</p>
          </div>
        ) : status === 'host_connected' ? (
          <div className="flex flex-col items-center space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-lg transition-transform hover:scale-105 duration-300">
              <QRCodeSVG 
                value={qrUrl} 
                size={220}
                level="H"
                includeMargin={false}
              />
            </div>
            
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-2 text-cyan-400 font-medium">
                <Smartphone className="w-5 h-5" />
                <span>Scan to Connect</span>
              </div>
              <p className="text-xs text-neutral-500 max-w-[250px]">
                Open the iGun iOS app and scan this code to link your controller.
              </p>
            </div>
            
            <div className="mt-4 px-4 py-2 bg-black/30 rounded-lg font-mono text-xs text-neutral-400 border border-white/5">
              ID: {sessionId} | IP: {localIp}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
