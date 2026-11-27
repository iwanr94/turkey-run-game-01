// Tom's Great Escape — keyboard + mouse input, one small state machine.
// Jump is edge-triggered (a press, not a hold); slide is level-triggered.
export class Input {
  constructor(canvas, onFirstGesture) {
    this.jumpPressed = false;
    this.slideHeld = false;
    this.anyPressed = false;
    this.onFirstGesture = onFirstGesture || (() => {});
    this._gestured = false;

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this._gesture();
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.jumpPressed = true;
        this.anyPressed = true;
        e.preventDefault();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.slideHeld = true;
        this.anyPressed = true;
        e.preventDefault();
      } else if (e.code === 'Enter') {
        this.anyPressed = true;
      } else if (e.code === 'KeyP') {
        this.pausePressed = true;
      } else if (e.code === 'KeyR') {
        this.restartPressed = true;
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
    });
    canvas.addEventListener('pointerdown', (e) => {
      this._gesture();
      this.jumpPressed = true;
      this.anyPressed = true;
      e.preventDefault();
    });
    window.addEventListener('blur', () => { this.slideHeld = false; });
  }

  _gesture() {
    if (!this._gestured) { this._gestured = true; this.onFirstGesture(); }
  }

  // Read once per frame: the game consumes the edge events after polling.
  consumeJump() { const j = this.jumpPressed; this.jumpPressed = false; return j; }
  consumeAny() { const a = this.anyPressed; this.anyPressed = false; return a; }
  consumePause() { const p = this.pausePressed; this.pausePressed = false; return p; }
  consumeRestart() { const r = this.restartPressed; this.restartPressed = false; return r; }
  sliding() { return this.slideHeld; }
}
