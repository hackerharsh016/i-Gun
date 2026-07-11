import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';

const generateNoiseCanvas = (size: number, octaves: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);

  for (let o = 0; o < octaves; o++) {
    const res = Math.pow(2, o + 3); 
    const offCanvas = document.createElement('canvas');
    offCanvas.width = res;
    offCanvas.height = res;
    const offCtx = offCanvas.getContext('2d');
    if (!offCtx) continue;

    for (let x = 0; x < res; x++) {
      for (let y = 0; y < res; y++) {
        const v = Math.floor(Math.random() * 255);
        offCtx.fillStyle = `rgb(${v},${v},${v})`;
        offCtx.fillRect(x, y, 1, 1);
      }
    }

    ctx.globalAlpha = 1 / (o + 1);
    ctx.drawImage(offCanvas, 0, 0, size, size);
  }
  ctx.globalAlpha = 1.0;
  return canvas;
};

const createAsphaltMaps = () => {
  const size = 1024;
  const noiseCanvas = generateNoiseCanvas(size, 4);

  const roughnessCanvas = document.createElement('canvas');
  roughnessCanvas.width = size;
  roughnessCanvas.height = size;
  const rCtx = roughnessCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (rCtx && bCtx) {
    const imgData = noiseCanvas.getContext('2d')?.getImageData(0, 0, size, size);
    const rData = rCtx.createImageData(size, size);
    const bData = bCtx.createImageData(size, size);

    if (imgData) {
      for (let i = 0; i < imgData.data.length; i += 4) {
        const val = imgData.data[i]; 

        const isPuddle = val < 110;

        const rVal = isPuddle ? 0 : 200;
        rData.data[i] = rData.data[i+1] = rData.data[i+2] = rVal;
        rData.data[i+3] = 255;

        const bVal = isPuddle ? 128 : (Math.random() * 60 + 100);
        bData.data[i] = bData.data[i+1] = bData.data[i+2] = bVal;
        bData.data[i+3] = 255;
      }
      rCtx.putImageData(rData, 0, 0);
      bCtx.putImageData(bData, 0, 0);
    }
  }

  const roughnessTex = new THREE.CanvasTexture(roughnessCanvas);
  roughnessTex.wrapS = THREE.RepeatWrapping;
  roughnessTex.wrapT = THREE.RepeatWrapping;
  roughnessTex.repeat.set(10, 10);

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(10, 10);

  return { roughnessTex, bumpTex };
};

const createWindowTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#030303';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 12;
  const w = 512 / cols;
  const h = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() > 0.8) { 
        ctx.fillStyle = Math.random() > 0.5 ? '#ffddaa' : '#aaddff';
        ctx.fillRect(c * w + 4, r * h + 4, w - 8, h - 8);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  return tex;
};

export const InteriorEnvironment: React.FC = () => {
  const [maps, setMaps] = useState<{ roughnessTex: THREE.CanvasTexture, bumpTex: THREE.CanvasTexture } | null>(null);
  const [windowMap, setWindowMap] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    setMaps(createAsphaltMaps());
    setWindowMap(createWindowTexture());
  }, []);

  const rainCount = 10000;
  const rainRef = useRef<THREE.InstancedMesh>(null);

  const [rainGeo, rainMat, rainMatrices] = useMemo(() => {

    const geo = new THREE.PlaneGeometry(0.002, 1.2);
    const mat = new THREE.MeshBasicMaterial({ 
      color: '#ffffff', 
      transparent: true, 
      opacity: 0.08, 
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending 
    });
    const matrices = new Float32Array(rainCount * 16);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rainCount; i++) {
      dummy.position.set((Math.random() - 0.5) * 60, Math.random() * 50, (Math.random() - 0.5) * 60);
      dummy.rotation.y = Math.random() * Math.PI;
      dummy.rotation.z = Math.random() * 0.03;
      dummy.updateMatrix();
      dummy.matrix.toArray(matrices, i * 16);
    }
    return [geo, mat, matrices];
  }, []);

  useFrame((_, delta) => {
    if (rainRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < rainCount; i++) {
        rainRef.current.getMatrixAt(i, dummy.matrix);
        dummy.position.setFromMatrixPosition(dummy.matrix);
        dummy.position.y -= delta * 70; 
        if (dummy.position.y < 0) {
          dummy.position.y = 30 + Math.random() * 10;
        }
        dummy.updateMatrix();
        rainRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const { buildings, lamps } = useMemo(() => {
    const b = [];
    const l = [];
    const plasterColors = ['#dca78e', '#e5c983', '#85b9b1', '#d9cdbb', '#c58b90']; 

    for (let z = -120; z < 120; z += 12) {

      const leftHeight = 4 + Math.random() * 8; 
      const leftColor = plasterColors[Math.floor(Math.random() * plasterColors.length)];

      b.push({ pos: [-18, leftHeight/2, z], scale: [12, leftHeight, 10], color: leftColor });

      if (leftHeight > 6) {
        b.push({ pos: [-14, 4, z], scale: [4, 0.5, 10], color: leftColor }); 
      }

      if (Math.random() > 0.7) {
        b.push({ pos: [-13, 2, z], scale: [2, 3, 6], color: '#ffcc55', emissive: true });
      }

      const rightHeight = 4 + Math.random() * 8; 
      const rightColor = plasterColors[Math.floor(Math.random() * plasterColors.length)];
      b.push({ pos: [18, rightHeight/2, z], scale: [12, rightHeight, 10], color: rightColor });
      if (rightHeight > 6) {
        b.push({ pos: [14, 4, z], scale: [4, 0.5, 10], color: rightColor }); 
      }
      if (Math.random() > 0.7) {
        b.push({ pos: [13, 2, z], scale: [2, 3, 6], color: '#ffcc55', emissive: true });
      }

      if (Math.abs(z % 36) < 5) {
        l.push({ pos: [-10, 6, z], side: -1 });
        l.push({ pos: [10, 6, z], side: 1 });
      }
    }
    return { buildings: b, lamps: l };
  }, []);

  return (
    <group>
      <ambientLight intensity={0.1} color="#111822" />

      {lamps.map((lamp, i) => (
        <group key={`lamp-${i}`} position={lamp.pos as any}>

          <mesh position={[(lamp.side * -0.5), -4, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 8]} />
            <meshStandardMaterial color="#111" />
          </mesh>

          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.3]} />
            <meshBasicMaterial color="#ffddaa" />
          </mesh>
          <spotLight 
            position={[0, 0, 0]} 
            angle={0.8} 
            penumbra={0.5} 
            intensity={100} 
            distance={30}
            decay={1.5}
            color="#ffddaa" 
            castShadow
          />
        </group>
      ))}

      {maps && (
        <RigidBody type="fixed" friction={1}>
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[200, 200]} />
            <meshPhysicalMaterial 
              color="#1a1a1c" 
              metalness={0.2}
              roughness={0.9} 
              roughnessMap={maps.roughnessTex}
              bumpMap={maps.bumpTex}
              bumpScale={0.02}
              clearcoat={1.0}
              clearcoatRoughness={0.0}
            />
          </mesh>
        </RigidBody>
      )}

      <RigidBody type="fixed" friction={1}>
        <mesh receiveShadow position={[-13, 0.2, 0]}>
          <boxGeometry args={[10, 0.4, 200]} />
          <meshStandardMaterial color="#222" roughness={0.8} />
        </mesh>
        <mesh receiveShadow position={[13, 0.2, 0]}>
          <boxGeometry args={[10, 0.4, 200]} />
          <meshStandardMaterial color="#222" roughness={0.8} />
        </mesh>
      </RigidBody>

      {buildings.map((b, i) => (
        <RigidBody key={`bldg-${i}`} type="fixed" colliders="cuboid" position={b.pos as any}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={b.scale as any} />
            {b.emissive ? (
              <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={3.0} />
            ) : (
              <meshStandardMaterial 
                color={b.color} 
                roughness={0.9} 
                metalness={0.1}
                map={windowMap} 
              />
            )}
          </mesh>
        </RigidBody>
      ))}

      <instancedMesh ref={rainRef} args={[rainGeo, rainMat, rainCount]}>
        <instancedBufferAttribute attach="instanceMatrix" args={[rainMatrices, 16]} />
      </instancedMesh>
    </group>
  );
};
