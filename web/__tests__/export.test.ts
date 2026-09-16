import { describe, it, expect } from 'vitest';
import { encodeWAV } from '@/lib/export/audioExporter';

describe('Audio & Video Export Suite', () => {
  it('should encode float PCM buffers into a valid WAV blob', async () => {
    const sampleRate = 44100;
    const numSamples = 4410; // 0.1s
    const leftChannel = new Float32Array(numSamples);
    const rightChannel = new Float32Array(numSamples);

    // Generate a simple test tone
    for (let i = 0; i < numSamples; i++) {
      leftChannel[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate);
      rightChannel[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate);
    }

    const wavBlob = encodeWAV([leftChannel, rightChannel], sampleRate, 2);

    expect(wavBlob).toBeDefined();
    expect(wavBlob.type).toBe('audio/wav');
    // Header (44 bytes) + samples (4410 * 2 channels * 2 bytes = 17640) = 17684 bytes
    expect(wavBlob.size).toBe(44 + numSamples * 2 * 2);

    const arrayBuffer = await wavBlob.arrayBuffer();
    const view = new DataView(arrayBuffer);

    // Check RIFF header
    const riff = String.fromCharCode(
      view.getUint8(0),
      view.getUint8(1),
      view.getUint8(2),
      view.getUint8(3)
    );
    expect(riff).toBe('RIFF');

    // Check WAVE header
    const wave = String.fromCharCode(
      view.getUint8(8),
      view.getUint8(9),
      view.getUint8(10),
      view.getUint8(11)
    );
    expect(wave).toBe('WAVE');
  });
});
