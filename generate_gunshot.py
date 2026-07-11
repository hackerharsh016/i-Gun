import numpy as np
from scipy.io.wavfile import write

sample_rate = 44100
duration = 1.0
t = np.linspace(0, duration, int(sample_rate * duration), endpoint=False)

# 1. Transient Click (Hammer strike and bolt unlocking)
click_env = np.exp(-t * 1000)
click = np.random.normal(0, 1, len(t)) * click_env * 0.8

# 2. Explosive Blast (Gunpowder ignition)
blast_env = np.exp(-t * 30)
blast_noise = np.random.normal(0, 1, len(t))
# Lowpass filter the blast
window = np.ones(10)/10
blast_noise = np.convolve(blast_noise, window, mode='same')
blast = blast_noise * blast_env * 3.0

# 3. Heavy Sub-bass Thud (Chest punch)
thud_freq = 180 * np.exp(-t * 40) + 30
thud = np.sin(2 * np.pi * thud_freq * t) * np.exp(-t * 12) * 2.5

# 4. Mechanical Clack (Bolt carrier cycling backwards)
mech_env = np.exp(-(t - 0.05)**2 * 5000) * (t > 0.05)
mech = np.sin(2 * np.pi * 800 * t) * mech_env * 0.6

# Combine
audio = click + blast + thud + mech

# Soft clipping / Distortion (Mimics microphone peaking from extreme loudness)
audio = np.tanh(audio * 4.0)

# Normalize to 16-bit PCM format
audio = audio / np.max(np.abs(audio))
audio_int16 = np.int16(audio * 32767)

write('public/ak47.wav', sample_rate, audio_int16)
print("Gunshot audio generated at public/ak47.wav")
