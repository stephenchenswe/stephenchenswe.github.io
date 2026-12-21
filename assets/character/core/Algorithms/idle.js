// Routine changes are several minutes apart. A real obstruction can be
// cleared sooner, but never twice within a minute. Chat has its own priority.
const delays = {
  routine: [120, 210],
  clearance: [75, 105],
  settle: [3, 5]
};

export function pauseBeforeCast(reason = 'routine', random = Math.random) {
  const [low, high] = delays[reason] || delays.routine;
  return 1000 * (low + ((high - low) * (random() + random())) / 2);
}

export function awayFromEdges(view, stage) {
  const left = stage.x - view.x;
  const right = view.x + view.w - stage.x - stage.w;
  const margin = Math.max(16, Math.min(48, view.w * 0.04));
  return Math.min(left, right) > margin;
}

export function lowerCorner(view, stage, left = true) {
  return {
    x: view.x + (left ? 8 : Math.max(8, view.w - stage.w - 8)),
    y: view.y + Math.max(8, view.h - stage.h - 18)
  };
}

export function oppositeCorner(view, stage) {
  const onRight = stage.x + stage.w / 2 >= view.x + view.w / 2;
  return lowerCorner(view, stage, onRight);
}

// One timeout per avatar. A busy reader gets another chance, never a backlog.
export function idleClock(available, attempt) {
  let timer;

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }

  function check() {
    timer = undefined;
    if (!available()) return;
    if (!attempt()) timer = setTimeout(check, 1800 + Math.random() * 1400);
  }

  function reset(reason) {
    cancel();
    if (available()) timer = setTimeout(check, pauseBeforeCast(reason));
  }
  return { cancel, reset };
}
