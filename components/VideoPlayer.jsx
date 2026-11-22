'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from './lang';

const fmt = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

const ICONS = {
  play: <path d="M7 4.5v15l13-7.5z" fill="currentColor" />,
  pause: <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor" />,
  sound: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  muted: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="m15.5 9.5 5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  full: <path d="M4.5 9.5v-5h5M14.5 4.5h5v5M19.5 14.5v5h-5M9.5 19.5h-5v-5" fill="none" stroke="currentColor" strokeWidth="1.8" />,
};
const Glyph = ({ name }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

// Only one video plays at a time across the page.
let current = null;

/**
 * Branded video player for CDN videos (shaped by lib/work/queries.js):
 * red play button + duration before start, custom control bar while playing.
 * Progress/time are written straight to the DOM so playback doesn't re-render React.
 */
export default function VideoPlayer({ media: m, title, ratio }) {
  const ar = useLang() === 'ar';
  const root = useRef(null);
  const video = useRef(null);
  const seek = useRef(null);
  const backdrop = useRef(null);
  const time = useRef(null);
  const idle = useRef(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const lastVolume = useRef(1);
  const [active, setActive] = useState(true); // controls visible

  const [hd, sd] = m.sources || [];
  const label = title || m.alt || (ar ? 'فيديو' : 'Video');

  const paint = useCallback(() => {
    const v = video.current;
    if (!v || !root.current) return;
    // Live blurred backdrop: copy the current frame onto a tiny canvas; CSS
    // stretches + blurs it behind the video (fills fullscreen/letterbox space).
    const c = backdrop.current;
    if (c && v.readyState >= 2) c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
    const d = v.duration || m.duration || 0;
    const p = d ? v.currentTime / d : 0;
    root.current.style.setProperty('--p', p);
    if (v.buffered.length) root.current.style.setProperty('--b', d ? v.buffered.end(v.buffered.length - 1) / d : 0);
    if (seek.current) seek.current.value = String(p * 1000);
    if (time.current) time.current.textContent = `${fmt(v.currentTime)} / ${fmt(d)}`;
  }, [m.duration]);

  // Smooth progress while playing.
  useEffect(() => {
    if (!playing) return;
    let raf;
    const tick = () => {
      paint();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, paint]);

  const wake = useCallback(() => {
    setActive(true);
    clearTimeout(idle.current);
    idle.current = setTimeout(() => setActive(false), 2200);
  }, []);
  useEffect(() => () => clearTimeout(idle.current), []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused || v.ended) {
      if (current && current !== v) current.pause();
      current = v;
      setStarted(true);
      v.play().catch(() => {});
    } else v.pause();
  };

  const onSeek = (e) => {
    const v = video.current;
    const d = v?.duration || m.duration;
    if (!v || !d) return;
    v.currentTime = (Number(e.target.value) / 1000) * d;
    paint();
  };

  const onVolume = (e) => {
    const v = video.current;
    if (!v) return;
    const level = Number(e.target.value) / 100;
    v.volume = level;
    v.muted = level === 0;
    if (level > 0) lastVolume.current = level;
  };

  const toggleMute = () => {
    const v = video.current;
    if (!v) return;
    if (v.muted || v.volume === 0) {
      v.volume = v.volume || lastVolume.current || 1;
      v.muted = false;
    } else v.muted = true;
  };

  const fullscreen = () => {
    const v = video.current;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (root.current?.requestFullscreen) root.current.requestFullscreen();
    else v?.webkitEnterFullscreen?.(); // iOS Safari
  };

  const onKey = (e) => {
    const v = video.current;
    if (!v || e.target.type === 'range') return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'k') toggle();
    else if (k === 'm') toggleMute();
    else if (k === 'arrowup') v.volume = Math.min(1, v.volume + 0.1);
    else if (k === 'arrowdown') v.volume = Math.max(0, v.volume - 0.1);
    else if (k === 'f') fullscreen();
    else if (k === 'arrowright') v.currentTime += 5;
    else if (k === 'arrowleft') v.currentTime -= 5;
    else return;
    e.preventDefault();
    wake();
    paint();
  };

  return (
    <div
      ref={root}
      className={`vp${started ? ' is-started' : ''}${playing ? ' is-playing' : ''}${active || !playing ? ' is-active' : ''}`}
      // `ratio` = shared tile shape of the gallery; otherwise the video's own shape.
      style={{ aspectRatio: ratio || (m.width && m.height ? `${m.width} / ${m.height}` : '9 / 16'), '--p': 0, '--b': 0 }}
      onPointerMove={wake}
      onPointerLeave={() => playing && setActive(false)}
      onKeyDown={onKey}
    >
      <canvas
        ref={backdrop}
        className="vp-bg"
        width={32}
        height={m.width && m.height ? Math.max(1, Math.round((32 * m.height) / m.width)) : 57}
        aria-hidden="true"
      />
      <video
        ref={video}
        poster={m.poster}
        width={m.width}
        height={m.height}
        playsInline
        preload="metadata"
        onClick={toggle}
        onPlay={() => {
          setPlaying(true);
          wake();
        }}
        onPause={() => {
          setPlaying(false);
          setActive(true);
          paint();
        }}
        onEnded={() => {
          setPlaying(false);
          setActive(true);
        }}
        onLoadedMetadata={paint}
        onLoadedData={paint}
        onSeeked={paint}
        onProgress={paint}
        onVolumeChange={(e) => {
          setMuted(e.currentTarget.muted);
          setVolume(e.currentTarget.volume);
        }}
        style={m.blur ? { backgroundImage: `url(${m.blur})` } : undefined}
        aria-label={label}
      >
        {/* Phones get the 960px file, larger screens the full one. */}
        {sd && <source src={sd.src} type={sd.type} media="(max-width: 800px)" />}
        {hd && <source src={hd.src} type={hd.type} />}
      </video>

      {!started && (
        <>
          <button type="button" className="vp-big" onClick={toggle} aria-label={`${ar ? 'تشغيل' : 'Play'}: ${label}`}>
            <Glyph name="play" />
          </button>
          {m.duration ? <span className="vp-dur mono">{fmt(m.duration)}</span> : null}
        </>
      )}

      {started && (
        <div className="vp-bar">
          <div className="vp-track">
            <span className="vp-buf" />
            <span className="vp-fill" />
            <input
              ref={seek}
              type="range"
              min="0"
              max="1000"
              step="1"
              defaultValue="0"
              onInput={onSeek}
              aria-label={ar ? 'التقديم' : 'Seek'}
            />
          </div>
          <div className="vp-row">
            <button type="button" onClick={toggle} aria-label={playing ? (ar ? 'إيقاف مؤقت' : 'Pause') : ar ? 'تشغيل' : 'Play'}>
              <Glyph name={playing ? 'pause' : 'play'} />
            </button>
            <span ref={time} className="vp-time mono">
              0:00 / {fmt(m.duration)}
            </span>
            <div className="vp-vol vp-push">
              <button type="button" onClick={toggleMute} aria-label={muted || !volume ? (ar ? 'تشغيل الصوت' : 'Unmute') : ar ? 'كتم الصوت' : 'Mute'}>
                <Glyph name={muted || !volume ? 'muted' : 'sound'} />
              </button>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={muted ? 0 : Math.round(volume * 100)}
                onChange={onVolume}
                aria-label={ar ? 'مستوى الصوت' : 'Volume'}
                style={{ '--v': muted ? 0 : volume }}
              />
            </div>
            <button type="button" onClick={fullscreen} aria-label={ar ? 'ملء الشاشة' : 'Full screen'}>
              <Glyph name="full" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
