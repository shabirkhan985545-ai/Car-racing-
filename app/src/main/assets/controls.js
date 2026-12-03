/* controls.js - Multi-Touch, Keyboard & Mobile Gyroscope Steering Controller */

class InputController {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.keys = {};
    this.touch = {
      left: false,
      right: false,
      gas: false,
      brake: false,
      nitro: false,
      handbrake: false
    };

    this.gyroEnabled = false;
    this.gyroSteer = 0; // -1..1
    this.activePointers = new Map(); // pointerId -> controlName

    this._bindKeyboard();
    this._bindTouchButtons();
    this._bindGyroscope();
  }

  setGyroEnabled(enabled) {
    this.gyroEnabled = !!enabled;
    if (!this.gyroEnabled) {
      this.gyroSteer = 0;
    }
    if (this.gyroEnabled && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().catch(() => {});
    }
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyC' && this.callbacks.onCameraToggle) {
        this.callbacks.onCameraToggle();
      }
      if ((e.code === 'Escape' || e.code === 'KeyP') && this.callbacks.onPauseToggle) {
        this.callbacks.onPauseToggle();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      this.keys = {};
      this.resetTouch();
    });
  }

  _bindTouchButtons() {
    const mapping = [
      ['btn-ctrl-left', 'left'],
      ['btn-ctrl-right', 'right'],
      ['btn-ctrl-gas', 'gas'],
      ['btn-ctrl-brake', 'brake'],
      ['btn-ctrl-nitro', 'nitro'],
      ['btn-ctrl-handbrake', 'handbrake']
    ];

    const recomputeTouch = () => {
      for (const k of Object.keys(this.touch)) this.touch[k] = false;
      for (const ctrl of this.activePointers.values()) {
        this.touch[ctrl] = true;
      }
      for (const [id, ctrl] of mapping) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('pressed', this.touch[ctrl]);
      }
    };

    for (const [id, ctrl] of mapping) {
      const el = document.getElementById(id);
      if (!el) continue;

      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.callbacks.onUserInteract) this.callbacks.onUserInteract();
        this.activePointers.set(e.pointerId, ctrl);
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
        recomputeTouch();
        if (navigator.vibrate) {
          try { navigator.vibrate(12); } catch (_) {}
        }
      });

      const release = (e) => {
        this.activePointers.delete(e.pointerId);
        recomputeTouch();
      };

      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', release);
    }
  }

  _bindGyroscope() {
    // Native Android sensor bridge hook (from MainActivity.kt SensorManager)
    window.onAndroidTilt = (tiltNormalized) => {
      if (!this.gyroEnabled) return;
      const deadzone = 0.08;
      let v = Math.abs(tiltNormalized) < deadzone ? 0 : tiltNormalized;
      v = Math.max(-1, Math.min(1, v));
      this.gyroSteer = this.gyroSteer * 0.72 + v * 0.28;
    };

    // Standard browser fallback
    window.addEventListener('deviceorientation', (e) => {
      if (!this.gyroEnabled || e.beta === null || e.gamma === null) return;
      const isLandscape = window.innerWidth > window.innerHeight;
      let raw = isLandscape ? (e.beta / 32) : (e.gamma / 32);
      // Adjust if held inverted landscape
      if (isLandscape && window.orientation === -90) raw = -raw;
      const deadzone = 0.08;
      let v = Math.abs(raw) < deadzone ? 0 : raw;
      v = Math.max(-1, Math.min(1, v));
      this.gyroSteer = this.gyroSteer * 0.72 + v * 0.28;
    });
  }

  resetTouch() {
    this.activePointers.clear();
    for (const k of Object.keys(this.touch)) this.touch[k] = false;
    document.querySelectorAll('.ctrl-btn').forEach(el => el.classList.remove('pressed'));
  }

  getInput() {
    const gas = this.touch.gas || this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0;
    const brake = this.touch.brake || this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0;
    const nitro = !!(this.touch.nitro || this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['KeyN']);
    const handbrake = !!(this.touch.handbrake || this.keys['Space']);

    let steer = 0;
    if (this.touch.left || this.keys['KeyA'] || this.keys['ArrowLeft']) steer += 1;
    if (this.touch.right || this.keys['KeyD'] || this.keys['ArrowRight']) steer -= 1;

    if (steer === 0 && this.gyroEnabled) {
      // Positive steer = turn left in right-handed Three.js Y-up
      steer = -this.gyroSteer;
    }

    return { gas, brake, steer, nitro, handbrake };
  }
}

window.InputController = InputController;
