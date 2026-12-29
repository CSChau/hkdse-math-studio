/**
 * Optional, crisp Web Audio feedback for correct answers, combos, quest chests,
 * shop unlocks, and mission completion fanfares.
 * OFF by default — plays whenever the student enables Sound in Header or Settings.
 * Zero external audio files or network requests.
 */
let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedCtx;
}

export type SoundCueKind =
  | 'correct'
  | 'combo'
  | 'tile_pop'
  | 'quest_claim'
  | 'shop_buy'
  | 'mission_complete';

export function playSubtleChime(kind: SoundCueKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    const presets: Record<
      SoundCueKind,
      { notes: number[]; step: number; dur: number; peak: number; wave: OscillatorType }
    > = {
      tile_pop: {
        notes: [523.25],
        step: 0.04,
        dur: 0.09,
        peak: 0.03,
        wave: 'triangle',
      },
      correct: {
        notes: [587.33, 783.99],
        step: 0.075,
        dur: 0.22,
        peak: 0.048,
        wave: 'sine',
      },
      combo: {
        notes: [587.33, 739.99, 880, 1174.66],
        step: 0.065,
        dur: 0.24,
        peak: 0.055,
        wave: 'triangle',
      },
      quest_claim: {
        notes: [523.25, 659.25, 783.99, 1046.5],
        step: 0.07,
        dur: 0.28,
        peak: 0.06,
        wave: 'triangle',
      },
      shop_buy: {
        notes: [659.25, 987.77, 1318.51],
        step: 0.07,
        dur: 0.25,
        peak: 0.05,
        wave: 'sine',
      },
      mission_complete: {
        notes: [523.25, 659.25, 783.99, 1046.5, 1318.51],
        step: 0.085,
        dur: 0.34,
        peak: 0.06,
        wave: 'triangle',
      },
    };

    const preset = presets[kind];
    preset.notes.forEach((freq, idx) => {
      const start = now + idx * preset.step;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = preset.wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(preset.peak, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + preset.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + preset.dur + 0.02);
    });
  } catch {
    // Gracefully ignore audio errors in locked/headless browsers
  }
}
