/**
 * Subtle optional mobile haptic feedback (respects Reduced Motion automatically).
 * Gracefully no-ops on desktop browsers or devices without navigator.vibrate.
 */
export function triggerHaptic(
  pattern: 'tap' | 'hit' | 'victory',
  reducedMotion: boolean
): void {
  if (reducedMotion || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    if (pattern === 'tap') {
      navigator.vibrate(12);
    } else if (pattern === 'hit') {
      navigator.vibrate([18, 30, 18]);
    } else {
      navigator.vibrate([25, 40, 25, 40, 45]);
    }
  } catch {
    // Ignore unsupported vibration errors
  }
}
