const fs = require('fs');

const sampleRate = 44100;
const duration = 1.0;
const numSamples = sampleRate * duration;
const buffer = Buffer.alloc(44 + numSamples * 2);

// Write WAV header
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + numSamples * 2, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); 
buffer.writeUInt16LE(1, 20); 
buffer.writeUInt16LE(1, 22); 
buffer.writeUInt32LE(sampleRate, 24); 
buffer.writeUInt32LE(sampleRate * 2, 28); 
buffer.writeUInt16LE(2, 32); 
buffer.writeUInt16LE(16, 34); 
buffer.write('data', 36);
buffer.writeUInt32LE(numSamples * 2, 40);

// Generate audio (M416 PUBG Style - Sharp, punchy, metallic)
let prevNoise = 0;
for (let i = 0; i < numSamples; i++) {
  const t = i / sampleRate;
  
  // 1. Initial mechanical strike (sharp click)
  const click = (Math.random() * 2 - 1) * Math.exp(-t * 2000) * 1.5;
  
  // 2. High-pressure gas blast (filtered noise)
  const whiteNoise = Math.random() * 2 - 1;
  // Simple lowpass for brown-ish noise
  const brownNoise = (prevNoise + (0.02 * whiteNoise)) / 1.02;
  prevNoise = brownNoise;
  
  const blastEnv = Math.exp(-t * 40);
  const blast = brownNoise * blastEnv * 15.0; // Pushed very hard for clipping
  
  // 3. Body resonance (lower thump)
  const thumpFreq = 200 * Math.exp(-t * 60) + 50;
  const thump = Math.sin(2 * Math.PI * thumpFreq * t) * Math.exp(-t * 15) * 3.0;
  
  // 4. Action cycling (metallic clack shortly after)
  let clack = 0;
  if (t > 0.06) {
    const clackT = t - 0.06;
    clack = Math.sin(2 * Math.PI * 1200 * clackT) * Math.exp(-clackT * 800) * 0.8;
  }
  
  // Combine
  let sample = click + blast + thump + clack;
  
  // Hard clipping (mimics the 'pop' of a PUBG gunshot)
  sample = Math.max(-1.0, Math.min(1.0, sample));
  
  // Volume taper at the very end to avoid clicks
  if (t > 0.9) {
    sample *= (1.0 - t) * 10;
  }

  // Convert to 16-bit PCM
  let intVal = sample < 0 ? sample * 32768 : sample * 32767;
  buffer.writeInt16LE(Math.floor(intVal), 44 + i * 2);
}

fs.writeFileSync('public/ak47.wav', buffer);
console.log('Gunshot generated successfully.');
