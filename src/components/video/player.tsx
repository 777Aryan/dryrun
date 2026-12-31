"use client";
import { Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { scenes } from "@/lib/scenes";
import { cn, formatTime } from "@/lib/utils";
import { Scene } from "./scene";

function displayCaptions(track: TextTrack, enabled: boolean) {
  track.mode = enabled ? "showing" : "disabled";
}
const STEP = 4; // seconds per placeholder step
const RATES = [0.5, 1, 1.25, 1.5, 2];

type Props = {
  scene: string;
  courseSlug: string;
  title: string;
  portrait?: boolean;
  src?: string;
  captions?: string;
  startAt?: number;
  onSave?: (s: number) => void;
  autoPlay?: boolean;
  compact?: boolean;
};

/**
 * One set of controls over two sources: a real <video> when `src` is set,
 * otherwise a timed step-through of the lesson's placeholder animation.
 */
export function VideoPlayer({
  scene,
  courseSlug,
  title,
  portrait,
  src,
  captions,
  startAt = 0,
  onSave,
  autoPlay,
  compact,
}: Props) {
  const [volume, setVolume] = useState(100);
  const [muted, setMuted] = useState(false);
  const [cc, setCC] = useState(false);
  const [loading, setLoading] = useState(Boolean(src));
  const [error, setError] = useState("");
  const frames = scenes[scene] ?? [];
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (video.current) video.current.volume = volume / 100;
  }, [volume, src]);

  const [duration, setDuration] = useState(src ? 0 : frames.length * STEP);
  const [time, setTime] = useState(() =>
    src || startAt < frames.length * STEP - 1 ? startAt : 0,
  );
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [full, setFull] = useState(false);
  const timeRef = useRef(time);
  const save = useRef(onSave);
  useEffect(() => {
    timeRef.current = time;
    save.current = onSave;
  });
  useEffect(() => {
    const persist = () => save.current?.(timeRef.current);
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("pagehide", persist);
      persist();
    };
  }, []);

  // Placeholder clock. A real video drives `time` through its own events.
  useEffect(() => {
    if (src || !playing) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * rate;
      last = now;
      const next = Math.min(timeRef.current + dt, duration);
      setTime(next);
      if (next >= duration) {
        setPlaying(false);
        save.current?.(0);
      }
    }, 100);
    return () => clearInterval(id);
  }, [src, playing, rate, duration]);

  // Autoplay only the silent placeholder, and never against a reduced-motion preference.
  useEffect(() => {
    if (
      autoPlay &&
      !src &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const id = requestAnimationFrame(() => setPlaying(true));
      return () => cancelAnimationFrame(id);
    }
  }, [autoPlay, src]);

  useEffect(() => {
    if (video.current) video.current.playbackRate = rate;
  }, [rate]);

  const seek = useCallback(
    (t: number) => {
      const next = Math.max(0, Math.min(t, duration));
      setTime(next);
      if (video.current) video.current.currentTime = next;
    },
    [duration],
  );

  useEffect(() => {
    const track = video.current?.textTracks[0];
    if (track) displayCaptions(track, cc);
  }, [cc]);
  const toggle = () => {
    if (video.current)
      return void (video.current.paused
        ? video.current
            .play()
            .catch(() =>
              setError("Playback failed. Check the video file and try again."),
            )
        : video.current.pause());
    if (playing) save.current?.(timeRef.current);
    else if (time >= duration) setTime(0);
    setPlaying(!playing);
  };

  const toggleFull = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (full) return setFull(false);
    try {
      await box.current!.requestFullscreen();
    } catch {
      setFull(true);
    } // iPhone Safari: cover the viewport instead
  };
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === box.current);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  const step = Math.min(Math.floor(time / STEP), frames.length - 1);
  const ended = duration > 0 && time >= duration;
  const control =
    "grid size-10 shrink-0 place-items-center rounded-lg hover:bg-muted";

  return (
    <div
      ref={box}
      data-testid="player"
      className={cn(
        "overflow-hidden border bg-surface",
        full
          ? "fixed inset-0 z-50 flex flex-col justify-center rounded-none"
          : "rounded-2xl",
      )}
      onKeyDown={(e) => {
        const tag = (e.target as HTMLElement).tagName;
        if (tag === "INPUT" || tag === "SELECT") return;
        if (e.key === "k" || (e.key === " " && tag !== "BUTTON")) {
          e.preventDefault();
          toggle();
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          seek(time + 5);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          seek(time - 5);
        }
        if (e.key === "f") void toggleFull();
      }}
    >
      <div
        className={cn(
          "stage relative flex flex-col",
          portrait ? "aspect-[9/16]" : src ? "aspect-video" : "aspect-[4/3] sm:aspect-video",
          `stage-${courseSlug}`,
          full && "min-h-0 flex-1 !aspect-auto",
        )}
        onClick={toggle}
      >
        {src ? (
          <video
            ref={video}
            src={src}
            className="h-full w-full bg-black object-contain"
            muted={muted}
            playsInline
            preload="metadata"
            onWaiting={() => setLoading(true)}
            onPlaying={() => setLoading(false)}
            aria-label={title}
            onError={() => setError("Video unavailable. Check the file.")}
            onLoadedMetadata={(e) => {
              setLoading(false);
              const v = e.currentTarget;
              setDuration(v.duration);
              v.currentTime = startAt < v.duration - 1 ? startAt : 0;
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={(e) => {
              setPlaying(false);
              save.current?.(e.currentTarget.currentTime);
            }}
          >
            {captions && (
              <track
                kind="captions"
                srcLang="en"
                label="English"
                src={captions}
                onError={() => setError("Captions unavailable.")}
              />
            )}
          </video>
        ) : (
          <>
            {!compact && (
              <span className="absolute left-3 top-3 rounded-md border border-current/25 px-2 py-0.5 text-xs">
                Placeholder animation
              </span>
            )}
            <div className="grid min-h-0 flex-1 place-items-center px-3 pt-8">
              <Scene id={scene} step={step} className="h-full w-full" />
            </div>
            <p
              className="min-h-14 px-4 pb-3 text-center text-sm font-medium sm:text-base"
              aria-live={playing ? "off" : "polite"}
            >
              {frames[step].caption}
            </p>
          </>
        )}
        {loading && !error && (
          <span
            role="status"
            className="pointer-events-none absolute inset-0 grid place-items-center bg-black/50 text-sm text-white"
          >
            Loading video…
          </span>
        )}
        {!!src && !loading && !error && !playing && time === 0 && !compact && (
          <span className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-black/60 text-white">
              <Play className="ml-1 size-7" fill="currentColor" />
            </span>
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="px-3 pt-2 text-sm text-danger">
          {error}{" "}
          <button
            className="underline"
            onClick={() => {
              setError("");
              setLoading(true);
              video.current?.load();
            }}
          >
            Retry
          </button>
        </p>
      )}
      <div className="px-2 pb-1 pt-2 sm:px-3">
        <div className="relative mx-1 h-6">
          {/* One track: a segment per step (or a single one for real video), with the range input on top. */}
          <div
            className="pointer-events-none absolute inset-x-0 top-1/2 flex h-1 -translate-y-1/2 gap-1"
            aria-hidden
          >
            {(src ? [0] : frames.map((_, i) => i)).map((i) => {
              const fraction = src
                ? time / (duration || 1)
                : (time - i * STEP) / STEP;
              return (
                <span
                  key={i}
                  className="flex-1 overflow-hidden rounded-full bg-foreground/15"
                >
                  <span
                    className="block h-full bg-primary"
                    style={{
                      width: `${Math.max(0, Math.min(1, fraction)) * 100}%`,
                    }}
                  />
                </span>
              );
            })}
          </div>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            onPointerUp={() => save.current?.(timeRef.current)}
            aria-label="Seek"
            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
            className="seek absolute inset-0 w-full"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            className={control}
            onClick={toggle}
            aria-label={playing ? "Pause" : ended ? "Replay" : `Play ${title}`}
          >
            {playing ? (
              <Pause className="size-5" />
            ) : ended ? (
              <RotateCcw className="size-5" />
            ) : (
              <Play className="size-5" />
            )}
          </button>
          <span
            className="text-xs tabular-nums text-muted-foreground"
            data-testid="clock"
          >
            {formatTime(time)} / {formatTime(duration)}
          </span>
          <span className="flex-1" />
          {src && (
            <div className="flex items-center gap-1 pr-2 max-[419px]:order-last max-[419px]:w-full">
              <button
                type="button"
                className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted"
                aria-label={muted ? "Unmute" : "Mute"}
                onClick={() => setMuted(!muted)}
              >
                {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                aria-label="Volume"
                aria-valuetext={muted ? "Muted" : volume + "%"}
                value={muted ? 0 : volume}
                onChange={(event) => {
                  const next = event.currentTarget.valueAsNumber;
                  if (next > 0) setVolume(next);
                  setMuted(next === 0);
                }}
                className="h-8 w-20 cursor-pointer accent-primary max-[419px]:flex-1 sm:w-24"
              />
            </div>
          )}
          {src && captions && (
            <button
              className="size-8 text-xs font-semibold aria-pressed:text-accent-ink"
              aria-label="Captions"
              aria-pressed={cc}
              onClick={() => setCC(!cc)}
            >
              CC
            </button>
          )}
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            aria-label="Playback speed"
            className="h-9 rounded-lg border bg-surface px-0 text-xs sm:px-2"
          >
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
          <button
            type="button"
            className={control}
            onClick={() => void toggleFull()}
            aria-label={full ? "Exit fullscreen" : "Fullscreen"}
          >
            {full ? (
              <Minimize className="size-5" />
            ) : (
              <Maximize className="size-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
