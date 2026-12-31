// Short percussive UI effects. Create audio only on an explicit interaction.
let context: AudioContext | undefined;
let enabled = true;

export function setSound(on: boolean) {
  enabled = on;
  if (!on) void context?.suspend();
}

export function play(effect: "tap" | "flip" | "roll" | "win") {
  if (!enabled || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
  } catch {
    // The game still works if the browser disallows audio.
    return;
  }
  const ctx = context;
  if (ctx.state === "suspended") void ctx.resume();
  const rolling = effect === "roll";
  for (let i = 0; i < (rolling ? 9 : 1); i++) {
    const start = ctx.currentTime + i * 0.076 + i * i * 0.004;
    const end =
      start + (effect === "win" ? 0.32 : effect === "flip" ? 0.15 : 0.075);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = rolling ? "triangle" : "sine";
    osc.frequency.setValueAtTime(
      rolling ? 420 + (i % 3) * 170 : effect === "tap" ? 680 : 280,
      start,
    );
    osc.frequency.exponentialRampToValueAtTime(
      effect === "win" ? 1650 : effect === "flip" ? 850 : 120,
      end,
    );
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.085, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(end);
  }
}
