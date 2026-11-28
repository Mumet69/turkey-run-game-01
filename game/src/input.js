// input.js — keyboard and mouse/touch controls for Turkey Run.
export function makeInput(handlers) {
  const keys = new Set();
  let duckHeld = false;

  function onKeyDown(e) {
    const k = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    keys.add(k);
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') handlers.jump();
    if (k === 'ArrowDown' || k === 'KeyS') { duckHeld = true; handlers.duck(true); }
    if (k === 'Enter') handlers.confirm();
    if (k === 'KeyP') handlers.pause();
    if (k === 'KeyM') handlers.mute();
    if (k === 'KeyR') handlers.restart();
  }

  function onKeyUp(e) {
    keys.delete(e.code);
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { duckHeld = false; handlers.duck(false); }
  }

  function onPointerDown(e) {
    handlers.unlockAudio();
    if (e.target && e.target.closest && e.target.closest('canvas')) {
      // Tap / click: jump while playing, confirm on menus.
      if (handlers.isPlaying()) handlers.jump();
      else handlers.confirm();
    }
  }

  function attach() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
  }

  function detach() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('pointerdown', onPointerDown);
  }

  return { attach, detach, get duckHeld() { return duckHeld; } };
}
