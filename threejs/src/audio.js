/** Audio sintético local. Solo el botón o la tecla M pueden abrir el contexto. */
export class OceanSound {
  constructor() {
    this.enabled = false;
    this.paused = false;
  }

  open() {
    const ctx = this.ctx = new AudioContext();
    this.output = ctx.createGain();
    this.output.gain.value = 0;
    this.output.connect(ctx.destination);

    // El ruido filtrado sugiere una corriente grave detrás de las burbujas.
    const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = 290;
    this.ambient = ctx.createGain();
    source.connect(filter).connect(this.ambient).connect(this.output);
    source.start();
  }

  async toggle() {
    if (!this.ctx) this.open();
    if (!this.enabled) await this.ctx.resume();
    this.enabled = !this.enabled;
    this.output.gain.setTargetAtTime(this.enabled ? .38 : 0, this.ctx.currentTime, .025);
    this.pause(this.paused);
  }

  pause(paused) {
    this.paused = paused;
    if (!this.ctx) return;
    this.ambient.gain.setTargetAtTime(paused ? 0 : .45, this.ctx.currentTime, .08);
    clearTimeout(this.bubbles);
    if (this.enabled && !paused) this.bubble();
  }

  bubble() {
    const pitch = 380 + Math.random() * 360;
    this.note(pitch, 0, .11, .043, 1.75);
    this.note(pitch * .68, .15, .14, .033, 1.67);
    this.bubbles = setTimeout(() => this.bubble(), 2500 + Math.random() * 4500);
  }

  note(pitch, delay, length, level, ratio = 1) {
    const ctx = this.ctx, tone = ctx.createOscillator(), envelope = ctx.createGain();
    const start = ctx.currentTime + delay;
    tone.frequency.setValueAtTime(pitch, start);
    tone.frequency.exponentialRampToValueAtTime(pitch * ratio, start + length);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + .018);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
    tone.connect(envelope).connect(this.output);
    tone.start(start);
    tone.stop(start + length);
  }

  play(id) {
    if (!this.enabled) return;
    if (id === 'chest') this.note(185, 0, .42, .22, .43);
    const notes = id === 'victory' ? [392, 494, 587, 784, 988, 1175]
      : id === 'chest' ? [294, 440, 587, 880] : [659, 988];
    notes.forEach((pitch, i) => this.note(pitch, i * .13, .69, .16));
  }
}
