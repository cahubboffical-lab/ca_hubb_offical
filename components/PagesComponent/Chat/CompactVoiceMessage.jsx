"use client";
import { useRef, useState } from "react";
export default function CompactVoiceMessage({ src, sent }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [error, setError] = useState(false);
  const fmt = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2,"0")}`;
  const toggle = async () => { const a = ref.current; if (!a) return; if (!a.paused) a.pause(); else { try { await a.play(); setError(false); } catch { setError(true); } } };
  return <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 w-[300px] max-w-full ${sent ? "self-end bg-[#e5f0f2]" : "self-start bg-white"}`}>
    <audio ref={ref} src={src} preload="metadata" onDurationChange={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setError(true)} />
    <button type="button" aria-label={playing ? "Pause voice message" : "Play voice message"} onClick={toggle} className="rounded-full text-white bg-[#123747] hover:bg-[#244b60] focus-visible:ring-2 focus-visible:ring-primary" style={{width:44,height:44,minWidth:44,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",padding:0,cursor:"pointer"}}>{playing ? <svg viewBox="0 0 24 24" width="24" height="24" style={{width:24,height:24,flexShrink:0,display:"block"}} aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg> : <svg viewBox="0 0 24 24" width="24" height="24" style={{width:24,height:24,flexShrink:0,display:"block"}} aria-hidden="true"><path d="M8 4 L21 12 L8 20 Z" fill="currentColor"/></svg>}</button>
    <div className="flex-1 min-w-0">
      <div className="relative h-7 flex items-center gap-[3px]" aria-hidden="true">{Array.from({length:28},(_,i)=><span key={i} className="flex-1 rounded-full" style={{height: 6+((i*13+7)%19),background:i/28 < time/(duration||1)?"#087da5":"#9db1b8"}} />)}<input aria-label="Seek voice message" type="range" min="0" max={duration||1} step="0.01" value={time} disabled={!duration} onChange={e=>{if(ref.current){ref.current.currentTime=Number(e.target.value);setTime(Number(e.target.value));}}} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer focus-visible:opacity-100" /></div>
      <div className="text-xs text-[#506773]">{error ? "Audio unavailable" : fmt(playing || time ? time : duration)}</div>
    </div>
  </div>;
}
