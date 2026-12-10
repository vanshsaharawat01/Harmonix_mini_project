import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

function colorsFromCover(cover) {
  const colors = cover?.match(/#[\da-fA-F]{6}/g) || [];
  return [colors[0] || '#d7ff57', colors[1] || '#57d7ff'];
}

export default function Visualizer({ analyserRef, cover }) {
  const canvasRef = useRef(null);
  const { state } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const [colorA, colorB] = colorsFromCover(cover);
    let frameId;
    let width = 0;
    let height = 0;
    const frequencyData = analyser ? new Uint8Array(analyser.frequencyBinCount) : new Uint8Array(128);
    const timeData = analyser ? new Uint8Array(analyser.fftSize) : new Uint8Array(256).fill(128);
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const draw = (time) => {
      frameId = requestAnimationFrame(draw);
      context.clearRect(0, 0, width, height);
      if (analyser) {
        if (state.visualMode === 'waveform') analyser.getByteTimeDomainData(timeData);
        else analyser.getByteFrequencyData(frequencyData);
      }
      const bass = analyser ? frequencyData.slice(0, 12).reduce((sum, value) => sum + value, 0) / 12 / 255 : 0.12 + Math.sin(time / 420) * 0.04;
      const centerX = width / 2;
      const centerY = height / 2;
      const gradient = context.createLinearGradient(0, height, width, 0);
      gradient.addColorStop(0, colorA);
      gradient.addColorStop(1, colorB);

      if (state.visualMode === 'radial') {
        const radius = Math.min(width, height) * (0.18 + bass * 0.13);
        const glow = context.createRadialGradient(centerX, centerY, radius * 0.2, centerX, centerY, radius * 2.4);
        glow.addColorStop(0, `${colorA}66`);
        glow.addColorStop(1, `${colorB}00`);
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
        context.beginPath();
        context.arc(centerX, centerY, radius, 0, Math.PI * 2);
        context.strokeStyle = gradient;
        context.lineWidth = 2;
        context.shadowBlur = 22;
        context.shadowColor = colorA;
        context.stroke();
        context.shadowBlur = 0;
        for (let i = 0; i < 36; i += 1) {
          const value = analyser ? frequencyData[i * 2] / 255 : 0.2 + Math.sin(time / 380 + i) * 0.1;
          const angle = (i / 36) * Math.PI * 2;
          const inner = radius + 5;
          const outer = inner + 5 + value * 18;
          context.beginPath();
          context.moveTo(centerX + Math.cos(angle) * inner, centerY + Math.sin(angle) * inner);
          context.lineTo(centerX + Math.cos(angle) * outer, centerY + Math.sin(angle) * outer);
          context.strokeStyle = gradient;
          context.lineWidth = 2.5;
          context.lineCap = 'round';
          context.stroke();
        }
      } else if (state.visualMode === 'waveform') {
        context.beginPath();
        context.lineWidth = 2;
        context.lineCap = 'round';
        context.strokeStyle = gradient;
        context.shadowBlur = 12;
        context.shadowColor = colorA;
        for (let i = 0; i < timeData.length; i += 1) {
          const x = (i / (timeData.length - 1)) * width;
          const y = (timeData[i] / 255) * height;
          if (i === 0) context.moveTo(x, y); else context.lineTo(x, y);
        }
        context.stroke();
        context.shadowBlur = 0;
      } else {
        const count = 30;
        const gap = 3;
        const barWidth = Math.max(2, (width * 0.46 - gap * count) / count);
        const centerGap = 11;
        context.fillStyle = gradient;
        context.shadowBlur = 10;
        context.shadowColor = colorA;
        for (let i = 0; i < count; i += 1) {
          const value = analyser ? frequencyData[i * 2] / 255 : 0.14 + Math.abs(Math.sin(time / 460 + i * 0.38)) * 0.14;
          const barHeight = 5 + value * height * 0.38;
          const leftX = centerX - centerGap - (i + 1) * (barWidth + gap);
          const rightX = centerX + centerGap + i * (barWidth + gap);
          const y = centerY - barHeight / 2;
          context.beginPath(); context.roundRect(leftX, y, barWidth, barHeight, barWidth / 2); context.fill();
          context.beginPath(); context.roundRect(rightX, y, barWidth, barHeight, barWidth / 2); context.fill();
        }
        context.shadowBlur = 0;
        const glow = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, 42 + bass * 24);
        glow.addColorStop(0, `${colorA}38`);
        glow.addColorStop(1, `${colorA}00`);
        context.fillStyle = glow;
        context.beginPath(); context.arc(centerX, centerY, 60, 0, Math.PI * 2); context.fill();
      }
    };
    frameId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frameId); observer.disconnect(); };
  }, [analyserRef, cover, state.visualMode]);

  return <canvas ref={canvasRef} className="h-full w-full" aria-label={`${state.visualMode} audio visualizer`} />;
}