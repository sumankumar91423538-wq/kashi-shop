import { useCallback, useRef, useState } from 'react';

// AudioContext is module-scoped so it survives route changes and AdminApp
// remounts, and it is only created in response to a user gesture or a beep.
let audioContext = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) {
    try {
      audioContext = new AudioContextClass();
    } catch {
      audioContext = null;
    }
  }
  return audioContext;
}

function scheduleBeep(context) {
  const now = context.currentTime;
  const master = context.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  master.connect(context.destination);

  const first = context.createOscillator();
  first.type = 'sine';
  first.frequency.setValueAtTime(880, now);
  first.frequency.exponentialRampToValueAtTime(1040, now + 0.16);
  first.connect(master);
  first.start(now);
  first.stop(now + 0.28);

  const second = context.createOscillator();
  second.type = 'triangle';
  second.frequency.setValueAtTime(1320, now + 0.22);
  second.frequency.exponentialRampToValueAtTime(1180, now + 0.42);
  second.connect(master);
  second.start(now + 0.22);
  second.stop(now + 0.55);
}

/** Warm three-note "order received" chime for the customer checkout. */
function scheduleSuccess(context) {
  const now = context.currentTime;
  const master = context.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.12, now + 0.025);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
  master.connect(context.destination);

  [
    [523.25, 0, 0.28],
    [659.25, 0.19, 0.32],
    [783.99, 0.38, 0.5],
  ].forEach(([frequency, offset, duration]) => {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(frequency, now + offset);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.9, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
    tone.connect(gain);
    gain.connect(master);
    tone.start(now + offset);
    tone.stop(now + offset + duration + 0.02);
  });
}

export function useSound({ enabled = true } = {}) {
  const [unlocked, setUnlocked] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const unlockingRef = useRef(null);

  const unlockAudio = useCallback(async () => {
    if (unlockingRef.current) return unlockingRef.current;
    unlockingRef.current = (async () => {
      const context = getAudioContext();
      if (!context) {
        setBlocked(true);
        return false;
      }
      try {
        if (context.state === 'suspended') await context.resume();
        const active = context.state === 'running';
        setUnlocked(active);
        setBlocked(!active);
        return active;
      } catch {
        setBlocked(true);
        return false;
      } finally {
        unlockingRef.current = null;
      }
    })();
    return unlockingRef.current;
  }, []);

  const playNotification = useCallback(async () => {
    if (!enabled) return false;
    const context = getAudioContext();
    if (!context) {
      setBlocked(true);
      return false;
    }
    try {
      if (context.state === 'suspended') await context.resume();
      if (context.state !== 'running') {
        setBlocked(true);
        return false;
      }
      scheduleBeep(context);
      setUnlocked(true);
      setBlocked(false);
      return true;
    } catch {
      setBlocked(true);
      return false;
    }
  }, [enabled]);

  const playSuccess = useCallback(async () => {
    if (!enabled) return false;
    const context = getAudioContext();
    if (!context) {
      setBlocked(true);
      return false;
    }
    try {
      if (context.state === 'suspended') await context.resume();
      if (context.state !== 'running') {
        setBlocked(true);
        return false;
      }
      scheduleSuccess(context);
      setUnlocked(true);
      setBlocked(false);
      return true;
    } catch {
      setBlocked(true);
      return false;
    }
  }, [enabled]);

  const testSound = useCallback(async () => {
    const ready = await unlockAudio();
    if (ready) {
      await playNotification();
      return true;
    }
    return false;
  }, [playNotification, unlockAudio]);

  return { playNotification, playSuccess, unlockAudio, testSound, unlocked, blocked };
}

export default useSound;
