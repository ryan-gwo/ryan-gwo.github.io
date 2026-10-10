export type SpringValue = { value: number; velocity: number };

/** Exact damped oscillator step. Retargeting changes only the destination, never velocity.
 * The equation/initial conditions were independently checked in Wolfram Language.
 * These parameters are web tuning values, not Apple's spring constants. */
export function advanceSpring(state: SpringValue, target: number, dt: number, frequency = 23, damping = .82) {
  const decay = damping * frequency;
  const angular = frequency * Math.sqrt(1 - damping * damping);
  const offset = state.value - target;
  const coefficient = (state.velocity + decay * offset) / angular;
  const sine = Math.sin(angular * dt);
  const cosine = Math.cos(angular * dt);
  const envelope = Math.exp(-decay * dt);
  state.value = target + envelope * (offset * cosine + coefficient * sine);
  state.velocity = envelope * ((coefficient * angular - decay * offset) * cosine
    - (offset * angular + decay * coefficient) * sine);
}
