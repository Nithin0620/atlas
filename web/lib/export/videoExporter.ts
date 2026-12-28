import { ISessionCompanionEvent, ISessionTurn } from '@atlas/types';

export interface VideoExportProgress {
  status: 'initializing' | 'rendering' | 'encoding' | 'completed' | 'error';
  progress: number; // 0 to 100
  message?: string;
}

export interface RenderExportOptions {
  width?: number;
  height?: number;
  fps?: number;
  mentorName: string;
  mentorAvatar: string;
  subject: string;
  topic: string;
  transcript: ISessionTurn[];
  companionEvents: ISessionCompanionEvent[];
  audioElement?: HTMLAudioElement | null;
  fallbackDurationSeconds?: number;
  onProgress?: (p: VideoExportProgress) => void;
}

/**
 * Generates an MP4/WebM video export by animating an offscreen Canvas with:
 * - Real-time Waveform visualizer from audio (or animated fallback if silent)
 * - Live synchronized subtitle captions
 * - Dynamic split-screen KaTeX / Code Companion card callouts
 * - Mentor badge and session metrics
 */
export async function exportSessionVideo(options: RenderExportOptions): Promise<Blob> {
  const {
    width = 1280,
    height = 720,
    fps = 30,
    mentorName,
    mentorAvatar,
    subject,
    topic,
    transcript,
    companionEvents,
    audioElement = null,
    fallbackDurationSeconds,
    onProgress,
  } = options;

  onProgress?.({ status: 'initializing', progress: 5, message: 'Setting up canvas rendering pipeline...' });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2D rendering context');

  const canvasStream = canvas.captureStream(fps);
  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let dataArray: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));
  let combinedStream: MediaStream;

  if (audioElement) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    const source = audioCtx.createMediaElementSource(audioElement);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    const destination = audioCtx.createMediaStreamDestination();

    source.connect(analyser);
    analyser.connect(destination);
    analyser.connect(audioCtx.destination);

    dataArray = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...destination.stream.getAudioTracks(),
    ]);
  } else {
    combinedStream = new MediaStream([...canvasStream.getVideoTracks()]);
  }

  // Determine optimal MIME type
  const candidateTypes = audioElement
    ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  const mimeType =
    candidateTypes.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) || '';

  const recorderOptions: MediaRecorderOptions = {
    videoBitsPerSecond: 2500000,
    ...(mimeType ? { mimeType } : {}),
  };

  const mediaRecorder = new MediaRecorder(combinedStream, recorderOptions);

  const chunks: Blob[] = [];
  mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      chunks.push(e.data);
    }
  };

  const rawAudioDuration = audioElement?.duration;
  const totalDuration =
    rawAudioDuration && Number.isFinite(rawAudioDuration) && rawAudioDuration > 0
      ? rawAudioDuration
      : fallbackDurationSeconds && fallbackDurationSeconds > 0
        ? fallbackDurationSeconds
        : Math.max(8, Math.min(30, (transcript?.length || 1) * 3));

  if (audioElement) {
    audioElement.currentTime = 0;
  }

  const closeAudioCtx = () => {
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
    }
  };

  return new Promise(async (resolve, reject) => {
    let animationFrameId = 0;
    let isStopped = false;

    const finishRecording = () => {
      if (isStopped) return;
      isStopped = true;
      cancelAnimationFrame(animationFrameId);
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    };

    mediaRecorder.onstop = () => {
      onProgress?.({ status: 'completed', progress: 100, message: 'Video rendered successfully!' });
      const videoBlob = new Blob(chunks, { type: mimeType || 'video/webm' });
      closeAudioCtx();
      resolve(videoBlob);
    };

    mediaRecorder.onerror = (err) => {
      cancelAnimationFrame(animationFrameId);
      closeAudioCtx();
      reject(err);
    };

    onProgress?.({ status: 'rendering', progress: 10, message: 'Recording animated video canvas...' });
    mediaRecorder.start(500);

    let hasStartedAudio = false;
    if (audioElement) {
      try {
        await audioElement.play();
        hasStartedAudio = true;
      } catch {
        audioElement.muted = false;
        try {
          await audioElement.play();
          hasStartedAudio = true;
        } catch (playErr) {
          finishRecording();
          reject(playErr);
          return;
        }
      }
    }

    const startWallMs = performance.now();

    const renderLoop = () => {
      const currentTime = audioElement
        ? audioElement.currentTime
        : (performance.now() - startWallMs) / 1000;
      const progressPercent = Math.min(95, Math.floor((currentTime / totalDuration) * 90) + 10);
      onProgress?.({
        status: 'rendering',
        progress: progressPercent,
        message: `Rendering frame at ${Math.floor(currentTime)}s / ${Math.floor(totalDuration)}s...`,
      });

      // 1. Dark Glassmorphism Background
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#020617'); // slate-950
      bgGrad.addColorStop(0.5, '#0f172a'); // slate-900
      bgGrad.addColorStop(1, '#020617');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric grid or accent glow
      const glowGrad = ctx.createRadialGradient(width * 0.25, height * 0.4, 20, width * 0.25, height * 0.4, 350);
      glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.12)'); // sky-400
      glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Top Banner (Mentor Details)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      roundRect(ctx, 40, 30, width - 80, 80, 20);
      ctx.fill();
      ctx.stroke();

      // Avatar Icon
      ctx.font = '36px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.fillText(mentorAvatar || '🧑‍🏫', 60, 85);

      // Mentor Name & Title
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mentorName, 120, 68);

      ctx.font = '14px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#38bdf8'; // sky-400
      ctx.fillText(`${subject} • ${topic}`, 120, 92);

      // Atlas Brand Watermark
      ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('✦ ATLAS AI', width - 170, 75);

      // 3. Audio Waveform Visualizer in Left Stage
      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        for (let i = 0; i < dataArray.length; i++) {
          dataArray[i] = Math.floor(
            40 + 60 * Math.abs(Math.sin(currentTime * 4 + i * 0.45))
          );
        }
      }

      const waveX = 60;
      const waveY = 170;
      const waveW = width * 0.45;
      const waveH = 140;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
      roundRect(ctx, waveX, waveY, waveW, waveH, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.stroke();

      const numBars = 32;
      const barWidth = (waveW - 40) / numBars - 4;
      for (let i = 0; i < numBars; i++) {
        const val = dataArray[i * 2] || 10;
        const barHeight = Math.max(4, (val / 255) * (waveH - 40));
        const bx = waveX + 20 + i * (barWidth + 4);
        const by = waveY + waveH - 20 - barHeight;

        const barGrad = ctx.createLinearGradient(0, by, 0, by + barHeight);
        barGrad.addColorStop(0, '#38bdf8');
        barGrad.addColorStop(1, '#6366f1');
        ctx.fillStyle = barGrad;
        roundRect(ctx, bx, by, barWidth, barHeight, 3);
        ctx.fill();
      }

      // 4. Live Dialogue Captions (Subtitle Area)
      const currentTurn = findActiveTurn(transcript, currentTime);
      const subX = 60;
      const subY = 340;
      const subW = width * 0.45;
      const subH = 320;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      roundRect(ctx, subX, subY, subW, subH, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.stroke();

      if (currentTurn) {
        ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = currentTurn.role === 'assistant' ? '#38bdf8' : '#cbd5e1';
        ctx.fillText(
          currentTurn.role === 'assistant' ? `🎙️ ${mentorName}` : '👤 Learner',
          subX + 24,
          subY + 40
        );

        ctx.font = '16px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#f8fafc';
        wrapText(ctx, currentTurn.content, subX + 24, subY + 75, subW - 48, 26);
      } else {
        ctx.font = 'italic 16px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.fillText('Listening to voice tutoring session...', subX + 24, subY + 50);
      }

      // 5. Right Stage: Live Companion Math / Code Board
      const rightX = width * 0.53;
      const rightY = 170;
      const rightW = width * 0.41;
      const rightH = 490;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      roundRect(ctx, rightX, rightY, rightW, rightH, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Companion Header
      ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('📐 SYNCHRONIZED COMPANION BOARD', rightX + 24, rightY + 36);

      const activeCompanion = findActiveCompanion(companionEvents, currentTime);

      if (activeCompanion) {
        ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(
          `Card: ${activeCompanion.type.toUpperCase()}`,
          rightX + 24,
          rightY + 68
        );

        if (activeCompanion.type === 'formula') {
          // Formula Box
          ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
          roundRect(ctx, rightX + 20, rightY + 85, rightW - 40, 160, 12);
          ctx.fill();

          ctx.font = 'bold 20px "KaTeX_Math", "Times New Roman", serif';
          ctx.fillStyle = '#38bdf8';
          wrapText(ctx, activeCompanion.content, rightX + 40, rightY + 140, rightW - 80, 30);
        } else if (activeCompanion.type === 'code') {
          // Code Box
          ctx.fillStyle = '#090d16';
          roundRect(ctx, rightX + 20, rightY + 85, rightW - 40, 240, 12);
          ctx.fill();

          ctx.font = '13px "Courier New", Courier, monospace';
          ctx.fillStyle = '#a5f3fc';
          wrapText(ctx, activeCompanion.content, rightX + 35, rightY + 120, rightW - 70, 20);
        } else {
          // Takeaway / Notes Box
          ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
          roundRect(ctx, rightX + 20, rightY + 85, rightW - 40, 200, 12);
          ctx.fill();

          ctx.font = '15px system-ui, -apple-system, sans-serif';
          ctx.fillStyle = '#f1f5f9';
          wrapText(ctx, activeCompanion.content, rightX + 35, rightY + 120, rightW - 70, 24);
        }
      } else {
        ctx.font = 'italic 15px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.fillText('Formulas & companions will appear here as discussed.', rightX + 24, rightY + 90);
      }

      // Check if audio or silent timeline finished
      if (audioElement) {
        if (!audioElement.ended && (!hasStartedAudio || !audioElement.paused)) {
          animationFrameId = requestAnimationFrame(renderLoop);
        } else {
          finishRecording();
        }
      } else {
        if (currentTime < totalDuration) {
          animationFrameId = requestAnimationFrame(renderLoop);
        } else {
          finishRecording();
        }
      }
    };

    if (audioElement) {
      audioElement.onended = () => {
        finishRecording();
      };
    }

    animationFrameId = requestAnimationFrame(renderLoop);
  });
}

function findActiveTurn(transcript: ISessionTurn[], currentTime: number): ISessionTurn | null {
  if (!transcript || transcript.length === 0) return null;
  let active = transcript[0];
  for (const turn of transcript) {
    if (typeof turn.offsetSeconds === 'number' && turn.offsetSeconds <= currentTime) {
      active = turn;
    } else if (typeof turn.offsetSeconds === 'number' && turn.offsetSeconds > currentTime) {
      break;
    }
  }
  return active;
}

function findActiveCompanion(events: ISessionCompanionEvent[], currentTime: number): ISessionCompanionEvent | null {
  if (!events || events.length === 0) return null;
  let active: ISessionCompanionEvent | null = null;
  for (const ev of events) {
    if (typeof ev.offsetSeconds === 'number' && ev.offsetSeconds <= currentTime) {
      active = ev;
    }
  }
  return active || events[0] || null;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let curY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, curY);
      line = words[n] + ' ';
      curY += lineHeight;
      if (curY > y + 250) {
        // Prevent overflowing out of bounds
        ctx.fillText(line + '...', x, curY);
        return;
      }
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, curY);
}
