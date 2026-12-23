import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Film,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS } from '../data/conferenceData';
import { ResilientImage } from './ResilientImage';

type CinemaTransition = 'zoom-push' | 'dissolve' | 'iris' | 'wipe';

interface ShowreelScene {
  id: string;
  title: string;
  hindiTitle: string;
  subtitle: string;
  category: string;
  image: string;
  duration: number;
  panFrom: { x: number; y: number; scale: number };
  panTo: { x: number; y: number; scale: number };
  fallbackGrad: [string, string];
}

const SCENES: ShowreelScene[] = [
  {
    id: 'aerial-blue-city',
    title: 'Aerial View — The Blue City of Jodhpur',
    hindiTitle: 'नीली नगरी जोधपुर',
    subtitle: '55th Annual National Conference of IAPSM · Proposed Feb 2028',
    category: 'Drone Establishing Shot',
    image: ASSETS.droneAerial,
    duration: 5,
    panFrom: { x: 0, y: 0.03, scale: 1.02 },
    panTo: { x: -0.02, y: -0.03, scale: 1.14 },
    fallbackGrad: ['#10254D', '#183D7A'],
  },
  {
    id: 'mehrangarh',
    title: 'Mehrangarh Citadel — Crown of Marwar',
    hindiTitle: 'मेहरानगढ़ दुर्ग (1459)',
    subtitle: 'Rising 125 metres above Jodhpur’s sunlit indigo rooftops',
    category: 'Famous Jodhpur',
    image: ASSETS.heroMehrangarh,
    duration: 5,
    panFrom: { x: -0.03, y: 0.02, scale: 1.12 },
    panTo: { x: 0.03, y: -0.02, scale: 1.03 },
    fallbackGrad: ['#183D7A', '#5C4426'],
  },
  {
    id: 'plenary-hall',
    title: 'Scientific Plenaries & Research Innovation',
    hindiTitle: 'वैज्ञानिक सत्र एवं शोध',
    subtitle: 'Proposed Host: ICMR–NIHR Jodhpur · Tradition Meets Tomorrow',
    category: '55th IAPSMCON 2028',
    image: ASSETS.conferenceAuditorium,
    duration: 5,
    panFrom: { x: 0.02, y: 0.01, scale: 1.03 },
    panTo: { x: -0.02, y: -0.02, scale: 1.12 },
    fallbackGrad: ['#0B172A', '#0E6B6B'],
  },
  {
    id: 'jaswant-thada',
    title: 'Jaswant Thada — Makrana Marble Cenotaph',
    hindiTitle: 'जसवंत थड़ा',
    subtitle: 'Translucent marble jali screens mirrored in tranquil hill waters',
    category: 'Famous Jodhpur',
    image: ASSETS.jaswantThada,
    duration: 5,
    panFrom: { x: -0.02, y: -0.02, scale: 1.04 },
    panTo: { x: 0.02, y: 0.02, scale: 1.13 },
    fallbackGrad: ['#0E4B52', '#183D7A'],
  },
  {
    id: 'umaid-bhawan',
    title: 'Umaid Bhawan Palace — Chittar Hill Landmark',
    hindiTitle: 'उम्मेद भवन पैलेस',
    subtitle: 'Interlocking golden sandstone blending Art Deco & Marwar heritage',
    category: 'Famous Jodhpur',
    image: ASSETS.umaidBhawan,
    duration: 5,
    panFrom: { x: 0.03, y: 0.02, scale: 1.12 },
    panTo: { x: -0.02, y: -0.01, scale: 1.03 },
    fallbackGrad: ['#5E3F15', '#B07C25'],
  },
  {
    id: 'sardar-market',
    title: 'Ghanta Ghar & Historic Old City Bazaars',
    hindiTitle: 'घंटाघर एवं सरदार बाज़ार',
    subtitle: 'Bandhej textiles, Jodhpuri juttis, Mathania spices & silver crafts',
    category: 'Famous Jodhpur',
    image: ASSETS.sardarMarket,
    duration: 5,
    panFrom: { x: -0.02, y: 0.02, scale: 1.03 },
    panTo: { x: 0.03, y: -0.02, scale: 1.13 },
    fallbackGrad: ['#5E2414', '#A84426'],
  },
  {
    id: 'culinary-thali',
    title: 'Authentic Taste of Marwar Cuisine',
    hindiTitle: 'जोधपुरी व्यंजन एवं थाली',
    subtitle: 'Mirchi Bada, Pyaaz Kachori, Makhaniya Lassi & Dal Baati Churma',
    category: 'Famous Jodhpur',
    image: ASSETS.culinaryThali,
    duration: 5,
    panFrom: { x: 0, y: -0.02, scale: 1.11 },
    panTo: { x: 0, y: 0.02, scale: 1.02 },
    fallbackGrad: ['#6E2E14', '#B07C25'],
  },
  {
    id: 'maru-ambassador',
    title: 'MARU — Public Health Ambassador of Rajasthan',
    hindiTitle: 'पधारो म्हारे देश — जोधपुर 2028',
    subtitle: 'Warm Rajasthani hospitality welcoming delegates nationwide',
    category: 'Conference Mascot',
    image: ASSETS.maruMascot,
    duration: 5,
    panFrom: { x: 0, y: 0.01, scale: 1.02 },
    panTo: { x: 0, y: -0.01, scale: 1.09 },
    fallbackGrad: ['#10254D', '#B07C25'],
  },
];

const SCENE_DURATION = 5;
const TOTAL_DURATION = SCENES.length * SCENE_DURATION; // 40 seconds
const TRANSITION_WINDOW = 0.9; // Smooth 0.9s transition overlap

const TRANSITION_MODES: { id: CinemaTransition; label: string }[] = [
  { id: 'zoom-push', label: '3D Zoom Push' },
  { id: 'dissolve', label: 'Cinema Dissolve' },
  { id: 'iris', label: 'Iris Reveal' },
  { id: 'wipe', label: 'Golden Wipe' },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawCoverFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  scene: ShowreelScene,
  w: number,
  h: number,
  progress: number,
  extraScale = 1,
) {
  const ease = easeInOutCubic(Math.min(1, Math.max(0, progress)));
  const scale =
    (scene.panFrom.scale + (scene.panTo.scale - scene.panFrom.scale) * ease) * extraScale;
  const panX = (scene.panFrom.x + (scene.panTo.x - scene.panFrom.x) * ease) * w;
  const panY = (scene.panFrom.y + (scene.panTo.y - scene.panFrom.y) * ease) * h;

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    if (imgRatio > canvasRatio) {
      drawH = h;
      drawW = h * imgRatio;
    } else {
      drawW = w;
      drawH = w / imgRatio;
    }

    drawW *= scale;
    drawH *= scale;

    const dx = (w - drawW) / 2 + panX;
    const dy = (h - drawH) / 2 + panY;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    // Rich painted fallback gradient while image decodes so canvas is never blank
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, scene.fallbackGrad[0]);
    grad.addColorStop(1, scene.fallbackGrad[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

export function ConferenceVideoPlayer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const timeRef = useRef<number>(0);
  const playingRef = useRef<boolean>(true);
  const speedRef = useRef<1 | 1.5>(1);
  const transitionRef = useRef<CinemaTransition>('zoom-push');

  // Optional gentle ambient drone audio
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [transitionMode, setTransitionMode] = useState<CinemaTransition>('zoom-push');
  const [audioOn, setAudioOn] = useState(false);
  const [hudTime, setHudTime] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    transitionRef.current = transitionMode;
  }, [transitionMode]);

  // Preload all 8 high-resolution Jodhpur & Conference frames once
  useEffect(() => {
    let mounted = true;
    SCENES.forEach((scene) => {
      const img = new Image();
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!mounted) return;
        imagesRef.current[scene.id] = img;
        setLoadedCount((c) => Math.min(SCENES.length, c + 1));
      };
      img.onerror = () => {
        if (!mounted) return;
        setLoadedCount((c) => Math.min(SCENES.length, c + 1));
      };
      img.src = scene.image;
      imagesRef.current[scene.id] = img;
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Subtle Web Audio harmonic chord (user-initiated only)
  const toggleAudio = useCallback(() => {
    if (!audioOn) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.001, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 0.8);
        master.connect(ctx.destination);

        // Warm tanpura-inspired Raag Bhupali drone (C3, G3, D4)
        [130.81, 196.0, 293.66].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(idx === 0 ? 0.5 : 0.22, ctx.currentTime);
          osc.connect(gain);
          gain.connect(master);
          osc.start();
        });

        audioCtxRef.current = ctx;
        masterGainRef.current = master;
        setAudioOn(true);
      } catch {
        setAudioOn(false);
      }
    } else {
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.exponentialRampToValueAtTime(
          0.0001,
          audioCtxRef.current.currentTime + 0.25,
        );
        const ctxToClose = audioCtxRef.current;
        window.setTimeout(() => {
          ctxToClose.close().catch(() => {});
        }, 300);
      }
      audioCtxRef.current = null;
      masterGainRef.current = null;
      setAudioOn(false);
    }
  }, [audioOn]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Core 60fps real-time HTML5 Canvas Cinema Engine
  const paintFrame = useCallback((t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return;

    const wrapped = ((t % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
    const sceneIdx = Math.min(SCENES.length - 1, Math.floor(wrapped / SCENE_DURATION));
    const localTime = wrapped - sceneIdx * SCENE_DURATION;
    const sceneProgress = localTime / SCENE_DURATION;
    const currentScene = SCENES[sceneIdx];
    const nextIdx = (sceneIdx + 1) % SCENES.length;
    const nextScene = SCENES[nextIdx];

    ctx.clearRect(0, 0, w, h);

    const timeRemaining = SCENE_DURATION - localTime;
    const inTransition = timeRemaining < TRANSITION_WINDOW;
    const blendRaw = inTransition ? 1 - timeRemaining / TRANSITION_WINDOW : 0;
    const blend = easeInOutCubic(Math.min(1, Math.max(0, blendRaw)));

    const currentImg = imagesRef.current[currentScene.id];
    const nextImg = imagesRef.current[nextScene.id];

    // Draw primary scene
    ctx.save();
    if (inTransition && transitionRef.current === 'zoom-push') {
      drawCoverFrame(ctx, currentImg, currentScene, w, h, sceneProgress, 1 + blend * 0.14);
    } else {
      drawCoverFrame(ctx, currentImg, currentScene, w, h, sceneProgress, 1);
    }
    ctx.restore();

    // Draw seamless cinema transition to next scene
    if (inTransition) {
      const mode = transitionRef.current;
      ctx.save();

      if (mode === 'dissolve') {
        ctx.globalAlpha = blend;
        drawCoverFrame(ctx, nextImg, nextScene, w, h, 0, 1);
      } else if (mode === 'zoom-push') {
        ctx.globalAlpha = blend;
        drawCoverFrame(ctx, nextImg, nextScene, w, h, 0, 0.92 + blend * 0.08);
      } else if (mode === 'iris') {
        const maxRadius = Math.hypot(w, h) * 0.65;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, Math.max(1, blend * maxRadius), 0, Math.PI * 2);
        ctx.clip();
        drawCoverFrame(ctx, nextImg, nextScene, w, h, 0, 1.04 - blend * 0.04);
        ctx.strokeStyle = 'rgba(232, 197, 123, 0.75)';
        ctx.lineWidth = Math.max(2, w * 0.0025);
        ctx.stroke();
      } else if (mode === 'wipe') {
        const edgeX = -w * 0.15 + blend * (w * 1.3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(edgeX, 0);
        ctx.lineTo(edgeX - w * 0.12, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.clip();
        drawCoverFrame(ctx, nextImg, nextScene, w, h, 0, 1);
        ctx.restore();

        // Warm golden cinema seam
        ctx.save();
        ctx.strokeStyle = 'rgba(232, 197, 123, 0.85)';
        ctx.lineWidth = Math.max(2, w * 0.003);
        ctx.beginPath();
        ctx.moveTo(edgeX, 0);
        ctx.lineTo(edgeX - w * 0.12, h);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Cinema golden-hour colour grade & legibility vignette
    const vignette = ctx.createLinearGradient(0, 0, 0, h);
    vignette.addColorStop(0, 'rgba(7, 14, 28, 0.42)');
    vignette.addColorStop(0.42, 'rgba(7, 14, 28, 0.08)');
    vignette.addColorStop(0.75, 'rgba(7, 14, 28, 0.48)');
    vignette.addColorStop(1, 'rgba(7, 14, 28, 0.90)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Subtle film-gate framing corners
    const pad = Math.round(w * 0.025);
    const arm = Math.round(w * 0.022);
    ctx.strokeStyle = 'rgba(232, 197, 123, 0.45)';
    ctx.lineWidth = Math.max(1.5, w * 0.0014);
    ctx.beginPath();
    // Top-left
    ctx.moveTo(pad, pad + arm);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + arm, pad);
    // Top-right
    ctx.moveTo(w - pad - arm, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + arm);
    ctx.stroke();
  }, []);

  // Main animation loop + HiDPI resize observer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(640, Math.round(rect.width * dpr));
      const targetH = Math.max(360, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      paintFrame(timeRef.current);
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(canvas);

    let rafId = 0;
    let lastTs = performance.now();
    let lastHudSync = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;

      if (playingRef.current) {
        timeRef.current = (timeRef.current + dt * speedRef.current) % TOTAL_DURATION;
      }

      paintFrame(timeRef.current);

      // Update React HUD smoothly ~10 times per second (avoids 60fps React tree thrash)
      if (now - lastHudSync > 100) {
        lastHudSync = now;
        setHudTime(timeRef.current);
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [paintFrame]);

  // Repaint immediately when images finish loading or transition changes
  useEffect(() => {
    paintFrame(timeRef.current);
  }, [loadedCount, transitionMode, paintFrame]);

  const activeIdx = Math.min(
    SCENES.length - 1,
    Math.floor((((hudTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION) / SCENE_DURATION),
  );
  const activeScene = SCENES[activeIdx];

  const seekTo = (nextTime: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION - 0.05, nextTime));
    timeRef.current = clamped;
    setHudTime(clamped);
    paintFrame(clamped);
  };

  const jumpScene = (idx: number) => {
    const wrappedIdx = (idx + SCENES.length) % SCENES.length;
    seekTo(wrappedIdx * SCENE_DURATION + 0.05);
  };

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    return `00:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#0B1222] border border-[#24324E] rounded-2xl overflow-hidden text-white shadow-2xl">
      {/* Top Cinema Control Header */}
      <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-[#0D172A]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#E8C57B]/15 border border-[#E8C57B]/40 flex items-center justify-center shrink-0">
            <Film className="w-4 h-4 text-[#E8C57B]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#E8C57B]">
              55th IAPSMCON 2028 · Official Destination Film
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-white">
              IAPSMCON 2028 — Famous Jodhpur Invitation Showreel
            </h2>
          </div>
        </div>

        {/* Transition Theme Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-white/60 mr-1 hidden sm:inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#E8C57B]" aria-hidden="true" />
            Transition:
          </span>
          {TRANSITION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setTransitionMode(m.id)}
              className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                transitionMode === m.id
                  ? 'bg-[#E8C57B] text-[#171A21] border-[#E8C57B] font-semibold'
                  : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 16:9 Real-Time 60fps HTML5 Cinema Viewport */}
      <div className="relative aspect-[16/9] max-h-[540px] w-full bg-[#070E1C] overflow-hidden select-none">
        <canvas
          ref={canvasRef}
          onClick={() => setIsPlaying((p) => !p)}
          aria-label="IAPSMCON 2028 Jodhpur Invitation Showreel video canvas"
          className="w-full h-full block cursor-pointer"
        />

        {/* Top HUD Strip */}
        <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-4 pointer-events-none">
          <div className="text-[11px] font-mono text-white/90 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-md border border-white/15">
            Scene 0{activeIdx + 1} / 0{SCENES.length} · {activeScene.category}
          </div>
          <div className="text-[11px] font-mono text-[#E8C57B] bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-md border border-white/15 tabular-nums">
            {formatTime(hudTime)} / {formatTime(TOTAL_DURATION)}
          </div>
        </div>

        {/* Center Play Overlay when Paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label="Resume showreel"
            className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#E8C57B] text-[#171A21] flex items-center justify-center shadow-2xl hover:scale-105 transition-transform"
          >
            <Play className="w-7 h-7 fill-current ml-1" aria-hidden="true" />
          </button>
        )}

        {/* Bottom Caption Overlay */}
        <div className="absolute bottom-4 left-5 right-5 sm:bottom-6 sm:left-7 sm:right-7 pointer-events-none">
          <p className="font-hindi text-xs sm:text-sm text-[#E8C57B] drop-shadow">
            {activeScene.hindiTitle}
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-white mt-0.5 drop-shadow">
            {activeScene.title}
          </h3>
          <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-2xl drop-shadow">
            {activeScene.subtitle}
          </p>
        </div>
      </div>

      {/* Transport Controls & Interactive Timeline Scrubber */}
      <div className="px-5 sm:px-7 py-4 bg-[#0D172A] border-t border-white/10 space-y-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-white/75 tabular-nums w-11">
            {formatTime(hudTime)}
          </span>
          <input
            type="range"
            min={0}
            max={TOTAL_DURATION - 0.1}
            step={0.1}
            value={hudTime}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Scrub showreel timeline"
            className="flex-1 accent-[#E8C57B] cursor-pointer h-1.5 bg-white/20 rounded-lg"
          />
          <span className="font-mono text-xs text-white/75 tabular-nums w-11 text-right">
            {formatTime(TOTAL_DURATION)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#171A21] bg-[#E8C57B] hover:bg-[#DFB660] rounded-md transition-colors whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Pause Reel
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Play Reel
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => jumpScene(activeIdx - 1)}
              aria-label="Previous chapter"
              className="p-2 rounded-md border border-white/15 text-white/85 hover:bg-white/10 transition-colors"
            >
              <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => jumpScene(activeIdx + 1)}
              aria-label="Next chapter"
              className="p-2 rounded-md border border-white/15 text-white/85 hover:bg-white/10 transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                seekTo(0);
                setIsPlaying(true);
              }}
              aria-label="Restart showreel"
              className="p-2 rounded-md border border-white/15 text-white/85 hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
              className="px-3 py-1.5 text-xs font-mono rounded-md border border-white/15 text-white/85 hover:bg-white/10 transition-colors tabular-nums"
            >
              {speed}x Speed
            </button>

            <button
              type="button"
              onClick={toggleAudio}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                audioOn
                  ? 'bg-[#0E6B6B] border-[#0E6B6B] text-white'
                  : 'border-white/15 text-white/80 hover:bg-white/10'
              }`}
            >
              {audioOn ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Rajasthani Drone On
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  Ambient Sound
                </>
              )}
            </button>
          </div>
        </div>

        {/* 8-Scene Visual Chapter Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2 border-t border-white/10">
          {SCENES.map((scene, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => jumpScene(idx)}
                className={`group text-left rounded-md overflow-hidden border transition-all ${
                  active
                    ? 'border-[#E8C57B] ring-1 ring-[#E8C57B]'
                    : 'border-white/15 opacity-75 hover:opacity-100 hover:border-white/40'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#101A2F]">
                  <ResilientImage
                    src={scene.image}
                    alt={scene.title}
                    fallbackTitle={scene.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="px-2 py-1.5 bg-[#0A1120]">
                  <p className="font-mono text-[10px] text-[#E8C57B] tabular-nums">
                    0{idx + 1} · {formatTime(idx * SCENE_DURATION)}
                  </p>
                  <p className="text-[11px] text-white/90 font-medium truncate mt-0.5">
                    {scene.title.split('—')[0].trim()}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
