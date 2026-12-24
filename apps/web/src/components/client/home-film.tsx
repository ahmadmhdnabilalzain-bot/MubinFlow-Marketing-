"use client";
// The home's own film bar: play, a range to move through the film, the
// time. The range is the browser's own, so arrow keys seek.
import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { clock } from "../../lib/viewer";

export function HomeFilm({ src, poster, words }: { src: string;
  poster: string; words: { play: string; pause: string } }) {
  const film = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);
  const [end, setEnd] = useState(0);
  const toggle = () => {
    const v = film.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch((e: unknown) => console.warn("film not played", e));
    } else v.pause();
  };
  return <>
    <video ref={film} src={src} poster={poster} playsInline
      preload="metadata" onClick={toggle} className="home-view-media"
      onPlay={() => setOn(true)} onPause={() => setOn(false)}
      onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => setEnd(e.currentTarget.duration)} />
    <div className="home-glass home-film-bar" data-testid="film-bar">
      <button type="button" className="app-focus home-round"
        onClick={toggle} aria-label={on ? words.pause : words.play}>
        {on ? <Pause size={18} aria-hidden />
          : <Play size={18} aria-hidden />}</button>
      <input type="range" min={0} max={end || 1} step={0.1} value={at}
        aria-label={words.play} aria-valuetext={clock(at)} dir="ltr"
        className="app-focus home-seek"
        onChange={(e) => {
          const t = Number(e.target.value);
          if (film.current) film.current.currentTime = t;
          setAt(t);
        }} />
      <span dir="ltr" className="home-time">{clock(at)} / {clock(end)}
      </span>
    </div>
  </>;
}
