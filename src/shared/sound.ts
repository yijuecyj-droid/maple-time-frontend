/**
 * Sound atmosphere for Maple Time — gentle synthesized click and ambient pad.
 *
 * No audio files, no dependencies. Everything is generated with Web Audio
 * oscillators at runtime so the bundle stays small and nothing has to be
 * downloaded. Autoplay rules: audio only starts after the first user gesture,
 * so the controller stays silent until someone toggles sound on.
 */

type SoundState = "muted" | "on";

interface AmbientVoice {
  readonly osc: OscillatorNode;
  readonly gain: GainNode;
}

const STORAGE_KEY = "maple.sound";

function readStoredState(): SoundState {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "on" ? "on" : "muted";
  } catch {
    return "muted";
  }
}

function writeStoredState(state: SoundState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, state);
  } catch {
    // Private mode / disabled storage — ignore, the toggle still works for the session.
  }
}

export interface SoundController {
  getState(): SoundState;
  setState(next: SoundState): void;
  subscribe(listener: (state: SoundState) => void): () => void;
  playClick(): void;
}

function supported(): boolean {
  return typeof window !== "undefined" &&
    typeof (window.AudioContext ?? (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext) === "function";
}

function createController(): SoundController {
  const listeners = new Set<(state: SoundState) => void>();
  let state: SoundState = supported() ? readStoredState() : "muted";
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let ambient: AmbientVoice[] = [];
  let ambientFilter: BiquadFilterNode | null = null;
  let filterLfo: OscillatorNode | null = null;
  let filterLfoGain: GainNode | null = null;

  function ensureContext(): AudioContext | null {
    if (!supported()) return null;
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.9;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    return ctx;
  }

  function startAmbient(): void {
    const audio = ensureContext();
    if (!audio || !masterGain || ambient.length > 0) return;

    // Low-pass filter gives the pad a warm, muffled tone.
    ambientFilter = audio.createBiquadFilter();
    ambientFilter.type = "lowpass";
    ambientFilter.frequency.value = 420;
    ambientFilter.Q.value = 0.9;
    ambientFilter.connect(masterGain);

    // Slow LFO on the filter cutoff for subtle motion.
    filterLfo = audio.createOscillator();
    filterLfo.frequency.value = 0.08;
    filterLfoGain = audio.createGain();
    filterLfoGain.gain.value = 80;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(ambientFilter.frequency);
    filterLfo.start();

    // Two detuned sines a perfect fifth apart — gentle, major-chord-ish bed.
    const pitches = [146.83, 220.0, 329.63]; // D3, A3, E4
    const now = audio.currentTime;
    ambient = pitches.map((freq, i) => {
      const osc = audio.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const gain = audio.createGain();
      gain.gain.value = 0;
      // Fade in to a very quiet level — the pad is meant to be felt, not heard.
      gain.gain.linearRampToValueAtTime(0.025 - i * 0.004, now + 2.2);
      osc.connect(gain);
      gain.connect(ambientFilter!);
      osc.start();
      return { osc, gain };
    });
  }

  function stopAmbient(): void {
    if (!ctx) return;
    const now = ctx.currentTime;
    ambient.forEach(({ osc, gain }) => {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
      osc.stop(now + 0.9);
    });
    ambient = [];
    if (filterLfo) {
      try { filterLfo.stop(now + 0.9); } catch { /* already stopped */ }
      filterLfo = null;
      filterLfoGain = null;
    }
    if (ambientFilter) {
      ambientFilter.disconnect();
      ambientFilter = null;
    }
  }

  function playClick(): void {
    if (state !== "on") return;
    const audio = ensureContext();
    if (!audio || !masterGain) return;

    const now = audio.currentTime;
    // A short warm "tock" — a quick pitch drop with a soft envelope.
    const osc = audio.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function emit(): void {
    for (const listener of listeners) listener(state);
  }

  function setState(next: SoundState): void {
    if (state === next) return;
    state = next;
    writeStoredState(state);
    if (state === "on") {
      startAmbient();
    } else {
      stopAmbient();
    }
    emit();
  }

  return {
    getState: () => state,
    setState,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    playClick,
  };
}

let singleton: SoundController | null = null;

export function getSound(): SoundController {
  if (!singleton) {
    singleton = createController();
  }
  return singleton;
}
