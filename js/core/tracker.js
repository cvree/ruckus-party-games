// Turns a camera into joints, on the device that has the camera. The picture is read, reduced to nine points
// per person and dropped. Nothing here can save or send a frame: the only thing that comes out is numbers.
const BASE = new URL('../../vendor/pose/', import.meta.url).href;
export const KEEP = [0, 11, 12, 13, 14, 15, 16, 23, 24];
export class Tracker {
  constructor(on) { this.on = on; this.live = false; }
  async start(facing = 'user', say = () => {}) {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'Unavailable' });
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: facing }, audio: false }); say('Learning what a person looks like…');
    const v = this.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = this.stream; await v.play(); this.stream.getVideoTracks()[0].onended = () => { if (this.live) { this.stop(); this.ended?.(); } };
    if (!this.pose) { const { PoseLandmarker } = await import('../../vendor/pose/vision_bundle.mjs'); const files = { wasmLoaderPath: BASE + 'vision_wasm_internal.js', wasmBinaryPath: BASE + 'vision_wasm_internal.wasm' }; const mk = d => PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + 'pose.bin', delegate: d }, runningMode: 'VIDEO', numPoses: 2 }); this.pose = await mk('GPU').catch(() => mk('CPU')); }
    this.live = true; this.last = performance.now(); this.loop();
  }
  stop() { this.live = false; this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; if (this.v) this.v.srcObject = null; }
  loop() { if (!this.live) return; const next = () => this.v.requestVideoFrameCallback ? this.v.requestVideoFrameCallback(() => this.loop()) : setTimeout(() => this.loop(), 33); const n = performance.now(); if (this.v.readyState >= 2 && n - this.last > 28) { this.last = n; try { this.on(this.pose.detectForVideo(this.v, n).landmarks, this.v.videoHeight / this.v.videoWidth || .5625); } catch (e) { console.warn(e); } } next(); }
}
/** Two people at most, nine joints each, three small whole numbers a joint. */
export const pack = all => all.slice(0, 2).map(L => KEEP.flatMap(i => [Math.round(L[i].x * 1000), Math.round(L[i].y * 1000), Math.round((L[i].visibility ?? 1) * 9)]));
export const unpack = b => Array.isArray(b) ? b.slice(0, 2).filter(a => Array.isArray(a) && a.length === KEEP.length * 3 && a.every(Number.isFinite)).map(a => { const L = Array.from({ length: 33 }, () => ({ x: .5, y: 2, visibility: 0 })); KEEP.forEach((k, i) => { L[k] = { x: a[i * 3] / 1000, y: a[i * 3 + 1] / 1000, visibility: a[i * 3 + 2] / 9 }; }); return L; }) : [];
