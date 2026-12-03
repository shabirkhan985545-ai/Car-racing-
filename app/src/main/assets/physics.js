/* physics.js - 3D Spline Track Geometry & Realistic Vehicle Dynamics */

class TrackSpline {
  constructor(points, roadWidth = 18, closed = true) {
    this.roadWidth = roadWidth;
    this.closed = closed;
    const vectors = points.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    this.curve = new THREE.CatmullRomCurve3(vectors, closed, 'catmullrom', 0.45);
    this.sampleCount = closed ? 720 : 480;
    this.samples = [];
    this.totalLength = 0;
    this._buildSamples();
  }

  _buildSamples() {
    const up = new THREE.Vector3(0, 1, 0);
    let prevPos = null;

    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / (this.closed ? this.sampleCount : this.sampleCount - 1);
      const pos = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const normal = new THREE.Vector3().crossVectors(right, tangent).normalize();

      if (prevPos) {
        this.totalLength += pos.distanceTo(prevPos);
      }
      prevPos = pos.clone();

      this.samples.push({
        index: i,
        t,
        pos,
        tangent,
        right,
        normal,
        distance: this.totalLength,
        width: this.roadWidth
      });
    }

    if (this.closed && this.samples.length > 1) {
      this.totalLength += this.samples[0].pos.distanceTo(this.samples[this.samples.length - 1].pos);
    }
  }

  getSample(idx) {
    const n = this.samples.length;
    const wrapped = ((idx % n) + n) % n;
    return this.samples[wrapped];
  }

  projectPoint(x, z, hintIdx = -1) {
    const n = this.samples.length;
    let bestIdx = 0;
    let bestDistSq = Infinity;

    if (hintIdx >= 0) {
      const windowRadius = 45;
      for (let offset = -windowRadius; offset <= windowRadius; offset++) {
        const idx = ((hintIdx + offset) % n + n) % n;
        const s = this.samples[idx];
        const dx = x - s.pos.x;
        const dz = z - s.pos.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = idx;
        }
      }
      // Fallback full scan if too far
      if (bestDistSq > 1600) {
        hintIdx = -1;
      }
    }

    if (hintIdx < 0) {
      for (let i = 0; i < n; i++) {
        const s = this.samples[i];
        const dx = x - s.pos.x;
        const dz = z - s.pos.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
    }

    const s = this.samples[bestIdx];
    const relX = x - s.pos.x;
    const relZ = z - s.pos.z;

    // Lateral offset (+ = right side of road, - = left side)
    const lateral = relX * s.right.x + relZ * s.right.z;
    // Fine longitudinal offset along tangent
    const along = relX * s.tangent.x + relZ * s.tangent.z;
    const height = s.pos.y + along * s.tangent.y;

    return {
      index: bestIdx,
      sample: s,
      lateral,
      along,
      height,
      distance: s.distance + along,
      halfWidth: s.width * 0.5
    };
  }
}

class VehiclePhysics {
  constructor(carSpec, upgrades = { engine: 0, tires: 0, brakes: 0, nitro: 0 }) {
    this.applySpecs(carSpec, upgrades);

    this.pos = new THREE.Vector3(0, 0, 0);
    this.vel = new THREE.Vector3(0, 0, 0); // vx, vy, vz
    this.heading = 0; // radians, 0 = +Z forward
    this.angularVel = 0;
    this.steerAngle = 0;
    this.wheelSpin = 0;

    this.speed = 0; // m/s
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.kmh = 0;

    this.rpm = 1000;
    this.gear = 1;
    this.nitro = 100;
    this.nitroActive = false;
    this.isDrifting = false;
    this.driftIntensity = 0;
    this.braking = false;

    this.pitch = 0;
    this.roll = 0;
    this.bounce = 0;
    this.bounceVel = 0;

    this.trackIndex = 0;
    this.totalProgress = 0;
    this.lap = 1;
    this.lastDist = 0;
    this.halfLapPassed = false;

    this.halfLength = 2.25;
    this.halfWidth = 1.02;
    this.lastImpactCooldown = 0;
  }

  applySpecs(carSpec, upgrades) {
    const eLvl = upgrades.engine || 0;
    const tLvl = upgrades.tires || 0;
    const bLvl = upgrades.brakes || 0;
    const nLvl = upgrades.nitro || 0;

    // Convert carSpec stats (0..100 scale) into physical SI-like units
    // Max speed ~ 58 m/s (208 km/h) up to 98 m/s (352 km/h) for hypercars
    this.maxSpeedMs = (54 + (carSpec.topSpeed / 100) * 38) * (1 + eLvl * 0.032);
    this.engineForce = (22 + (carSpec.accel / 100) * 20) * (1 + eLvl * 0.06);
    this.brakeDecel = (34 + (carSpec.braking / 100) * 18) * (1 + bLvl * 0.065);
    this.lateralGrip = (7.2 + (carSpec.handling / 100) * 5.2) * (1 + tLvl * 0.055);
    this.nitroMultiplier = 1.38 + (carSpec.nitroPower / 100) * 0.24 + nLvl * 0.04;
    this.nitroDrainRate = Math.max(14, 26 - nLvl * 2.2);
    this.nitroRechargeRate = 4.5 + nLvl * 1.1;
    this.steerResponsiveness = 2.4 + (carSpec.handling / 100) * 1.15;
  }

  resetAtTrack(spline, startIndex = 0, lateralOffset = 0) {
    const s = spline.getSample(startIndex);
    this.pos.copy(s.pos).addScaledVector(s.right, lateralOffset);
    this.vel.set(0, 0, 0);
    this.heading = Math.atan2(s.tangent.x, s.tangent.z);
    this.angularVel = 0;
    this.steerAngle = 0;
    this.speed = 0;
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.kmh = 0;
    this.rpm = 1000;
    this.gear = 1;
    this.nitro = 100;
    this.nitroActive = false;
    this.isDrifting = false;
    this.driftIntensity = 0;
    this.pitch = 0;
    this.roll = 0;
    this.bounce = 0;
    this.bounceVel = 0;
    this.trackIndex = startIndex;
    this.lastDist = s.distance;
    this.lap = 1;
    this.halfLapPassed = false;
    this.totalProgress = 0;
  }

  step(dt, input, spline, onCollision, onDriftScore) {
    dt = Math.min(dt, 0.045);
    if (this.lastImpactCooldown > 0) this.lastImpactCooldown -= dt;

    // 1. Project onto 3D track spline
    const proj = spline.projectPoint(this.pos.x, this.pos.z, this.trackIndex);
    this.trackIndex = proj.index;

    // 2. Forward and right basis vectors on XZ plane
    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    const rightX = Math.cos(this.heading);
    const rightZ = -Math.sin(this.heading);

    this.forwardSpeed = this.vel.x * fwdX + this.vel.z * fwdZ;
    this.lateralSpeed = this.vel.x * rightX + this.vel.z * rightZ;
    this.speed = Math.hypot(this.vel.x, this.vel.z);

    // 3. Steering angle smoothing with speed-sensitive reduction
    const speedNorm = Math.min(1, this.speed / 70);
    const maxSteer = 0.62 * (1 - speedNorm * 0.48);
    const targetSteer = input.steer * maxSteer;
    this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, dt * 11);

    // 4. Nitro handling
    this.nitroActive = input.nitro && this.nitro > 1 && input.gas > 0.1;
    if (this.nitroActive) {
      this.nitro = Math.max(0, this.nitro - this.nitroDrainRate * dt);
    } else {
      const driftBonus = this.isDrifting ? 14 : 0;
      this.nitro = Math.min(100, this.nitro + (this.nitroRechargeRate + driftBonus) * dt);
    }

    // 5. Longitudinal acceleration, braking & reverse
    let longAccel = 0;
    this.braking = false;

    if (input.gas > 0.05) {
      const topLimit = this.nitroActive ? this.maxSpeedMs * 1.18 : this.maxSpeedMs;
      const powerFalloff = Math.max(0.15, 1 - Math.pow(Math.max(0, this.forwardSpeed) / topLimit, 1.8));
      const boost = this.nitroActive ? this.nitroMultiplier : 1;
      longAccel += this.engineForce * input.gas * boost * powerFalloff;
    }

    if (input.brake > 0.05) {
      if (this.forwardSpeed > 1.5) {
        longAccel -= this.brakeDecel * input.brake;
        this.braking = true;
      } else {
        // Reverse gear
        if (this.forwardSpeed > -22) {
          longAccel -= 15 * input.brake;
        }
      }
    }

    if (input.handbrake && this.forwardSpeed > 4) {
      longAccel -= 14;
      this.braking = true;
    }

    // Slope gravity effect
    const slopeSin = proj.sample.tangent.y;
    longAccel -= slopeSin * 9.81 * 0.65;

    // Off-road surface drag if slightly outside asphalt shoulder
    const absLat = Math.abs(proj.lateral);
    const roadEdge = proj.halfWidth - 1.1;
    const onShoulder = absLat > roadEdge;

    // Aerodynamic drag + rolling resistance
    const dragCoeff = onShoulder ? 0.012 : 0.0042;
    const rollResist = (input.gas < 0.05 ? 3.2 : 0.9) * Math.sign(this.forwardSpeed);
    const aeroDrag = dragCoeff * this.forwardSpeed * Math.abs(this.forwardSpeed);

    let newForward = this.forwardSpeed + (longAccel - aeroDrag - (this.speed > 0.5 ? rollResist : 0)) * dt;
    if (input.gas < 0.05 && input.brake < 0.05 && Math.abs(newForward) < 0.25) {
      newForward = 0;
    }

    // 6. Cornering & Drift Lateral Physics
    const dirSign = newForward >= -0.2 ? 1 : -1;
    const turnRate = (newForward / 2.9) * Math.sin(this.steerAngle) * (this.steerResponsiveness * 0.44);
    const driftBoostTurn = input.handbrake ? 1.38 : 1.0;
    this.heading += turnRate * driftBoostTurn * dt * (Math.abs(newForward) > 0.6 ? 1 : 0);

    // Recompute basis after heading change
    const nFwdX = Math.sin(this.heading);
    const nFwdZ = Math.cos(this.heading);
    const nRightX = Math.cos(this.heading);
    const nRightZ = -Math.sin(this.heading);

    // Lateral slip damping (handbrake lowers rear grip -> controlled drift!)
    const activeGrip = input.handbrake ? this.lateralGrip * 0.28 : (onShoulder ? this.lateralGrip * 0.65 : this.lateralGrip);
    const lateralDamping = Math.exp(-activeGrip * dt);
    const newLateral = this.lateralSpeed * lateralDamping;

    // Detect drift state
    const slipRatio = Math.abs(newLateral) / Math.max(6, Math.abs(newForward));
    this.isDrifting = (slipRatio > 0.19 || (input.handbrake && Math.abs(input.steer) > 0.25)) && this.speed > 11;
    this.driftIntensity = this.isDrifting ? Math.min(1, slipRatio * 1.8) : 0;

    if (this.isDrifting && onDriftScore) {
      onDriftScore(dt * this.speed * 1.4);
    }

    // Reconstruct world velocity
    this.vel.x = nFwdX * newForward + nRightX * newLateral;
    this.vel.z = nFwdZ * newForward + nRightZ * newLateral;

    // 7. Integrate position
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;

    // Smooth vertical suspension follow to track height
    const targetY = proj.height;
    const heightDiff = targetY - this.pos.y;
    this.bounceVel += (heightDiff * 48 - this.bounceVel * 9.5) * dt;
    this.pos.y += this.bounceVel * dt;
    if (Math.abs(this.pos.y - targetY) > 1.5) this.pos.y = targetY;

    // 8. Trackside Guardrail / Barrier Collision
    const postProj = spline.projectPoint(this.pos.x, this.pos.z, this.trackIndex);
    this.trackIndex = postProj.index;
    const barrierLimit = postProj.halfWidth - this.halfWidth - 0.35;

    if (Math.abs(postProj.lateral) > barrierLimit) {
      const sideSign = Math.sign(postProj.lateral);
      const excess = Math.abs(postProj.lateral) - barrierLimit;
      const sr = postProj.sample.right;

      // Push car back inside barrier
      this.pos.x -= sr.x * sideSign * excess;
      this.pos.z -= sr.z * sideSign * excess;

      // Reflect outward velocity component & scrub speed
      const vOut = this.vel.x * sr.x * sideSign + this.vel.z * sr.z * sideSign;
      if (vOut > 0) {
        this.vel.x -= sr.x * sideSign * vOut * 1.35;
        this.vel.z -= sr.z * sideSign * vOut * 1.35;
        this.vel.multiplyScalar(0.88);
        this.bounceVel += 1.4;

        // Gently align heading along track tangent so car slides smoothly
        const trackYaw = Math.atan2(postProj.sample.tangent.x, postProj.sample.tangent.z);
        let diff = trackYaw - this.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.heading += diff * 0.22;

        if (vOut > 4.5 && this.lastImpactCooldown <= 0 && onCollision) {
          this.lastImpactCooldown = 0.35;
          onCollision(Math.min(1, vOut / 24));
        }
      }
    }

    // 9. Update telemetry: KM/H, Gears (1..6 / R), RPM, Suspension Pitch & Roll
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.kmh = Math.round(this.speed * 3.6);
    this.wheelSpin += (newForward / 0.36) * dt;

    if (newForward < -0.8) {
      this.gear = 'R';
      this.rpm = 1800 + Math.min(4500, Math.abs(newForward) * 180);
    } else {
      const speedRatio = Math.min(1, Math.max(0, newForward / this.maxSpeedMs));
      const g = Math.min(6, Math.max(1, Math.floor(speedRatio * 5.99) + 1));
      this.gear = g;
      const gearMin = (g - 1) / 6;
      const gearMax = g / 6;
      const inGear = (speedRatio - gearMin) / (gearMax - gearMin);
      this.rpm = Math.round(1400 + Math.max(0, Math.min(1, inGear)) * 6800 + (this.nitroActive ? 450 : 0));
    }

    // Suspension weight transfer
    const targetPitch = Math.max(-0.045, Math.min(0.045, -longAccel * 0.0012));
    const targetRoll = Math.max(-0.06, Math.min(0.06, -newLateral * 0.0045 + this.steerAngle * speedNorm * 0.05));
    this.pitch += (targetPitch - this.pitch) * Math.min(1, dt * 10);
    this.roll += (targetRoll - this.roll) * Math.min(1, dt * 10);

    // 10. Lap & progress tracking
    const totalLen = spline.totalLength;
    const curDist = postProj.distance;
    let deltaDist = curDist - this.lastDist;
    if (spline.closed) {
      if (deltaDist < -totalLen * 0.5) {
        // Crossed start/finish line forward!
        if (this.halfLapPassed) {
          this.lap++;
          this.halfLapPassed = false;
        }
        deltaDist += totalLen;
      } else if (deltaDist > totalLen * 0.5) {
        deltaDist -= totalLen;
      }
      if (curDist > totalLen * 0.4 && curDist < totalLen * 0.7) {
        this.halfLapPassed = true;
      }
    }
    this.totalProgress += deltaDist;
    this.lastDist = curDist;
  }

  resolveVehicleCollision(other, isTraffic = false, onImpact = null) {
    const dx = this.pos.x - other.pos.x;
    const dz = this.pos.z - other.pos.z;
    const minDistX = this.halfWidth + other.halfWidth;
    const minDistZ = this.halfLength + other.halfLength;

    // Fast circle pre-check
    const distSq = dx * dx + dz * dz;
    const maxR = minDistX + minDistZ;
    if (distSq > maxR * maxR * 0.55) return false;

    const dist = Math.sqrt(distSq) || 0.01;
    const nx = dx / dist;
    const nz = dz / dist;

    // Approximate collision radius along contact normal
    const minRadius = 2.25;
    if (dist >= minRadius) return false;

    const overlap = minRadius - dist;
    const share = isTraffic ? 0.8 : 0.5;
    this.pos.x += nx * overlap * share;
    this.pos.z += nz * overlap * share;
    if (!isTraffic) {
      other.pos.x -= nx * overlap * (1 - share);
      other.pos.z -= nz * overlap * (1 - share);
    }

    // Relative velocity along normal
    const rvx = this.vel.x - other.vel.x;
    const rvz = this.vel.z - other.vel.z;
    const velAlongNormal = rvx * nx + rvz * nz;

    if (velAlongNormal < 0) {
      const restitution = 0.52;
      const j = -(1 + restitution) * velAlongNormal * (isTraffic ? 0.7 : 0.5);
      this.vel.x += j * nx;
      this.vel.z += j * nz;
      this.vel.multiplyScalar(0.86);

      if (!isTraffic) {
        other.vel.x -= j * nx;
        other.vel.z -= j * nz;
      }

      const impactSpeed = Math.abs(velAlongNormal);
      if (impactSpeed > 3 && this.lastImpactCooldown <= 0) {
        this.lastImpactCooldown = 0.35;
        this.bounceVel += 1.6;
        if (onImpact) onImpact(Math.min(1, impactSpeed / 22));
      }
      return true;
    }
    return false;
  }
}

window.TrackSpline = TrackSpline;
window.VehiclePhysics = VehiclePhysics;
