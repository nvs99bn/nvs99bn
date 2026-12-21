// Measure completed render intervals, ignoring pauses, long stalls and scene setup.
export function mobileQuality() {
  let level = 0,
    duration = 0,
    frames = 0,
    fast = 0;
  const scales = [1, 0.84, 0.7];
  function reset() {
    duration = frames = fast = 0;
  }
  return {
    get scale() {
      return scales[level];
    },
    reset,
    sample(ms) {
      if (!(ms > 0 && ms < 400)) {
        reset();
        return false;
      }
      duration += ms;
      frames++;
      if (duration < 1600) return false;
      const fps = (1000 * frames) / duration;
      frames = duration = 0;
      fast = fps > 49 ? fast + 1 : 0;
      if (fps < 28 && level < scales.length - 1) level++;
      else if (level && fast >= 5) level--;
      else return false;
      reset();
      return true;
    },
  };
}
