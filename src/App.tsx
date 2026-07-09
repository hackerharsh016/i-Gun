import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainMenu } from './components/MainMenu';
import { GameCanvas } from './components/GameCanvas';
import { useNetworkStore } from './store/useNetworkStore';
import { MobileController } from './components/MobileController';

function DesktopApp() {
  const { status } = useNetworkStore();

  return (
    <>
      {status === 'controller_connected' ? (
        <GameCanvas />
      ) : (
        <MainMenu />
      )}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DesktopApp />} />
        <Route path="/controller" element={<MobileController />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
