// Turns one screen of the controller on its side, for games that are steered (owner, 2027-01-02). Everything else is held upright, like a remote.
// A web page cannot turn an iPhone, and most people have rotation locked. So while the page itself is upright the picture is turned instead, whichever
// way round the phone is being held. If the phone does turn its page, nothing has to be done: the ordinary sideways layout takes over.
const tall = matchMedia('(orientation:portrait)');
export class Side {
  constructor(motion) { this.mo = motion; this.on = false; this.way = 1; this.was = 0; const f = () => this.set(); tall.addEventListener?.('change', f); setInterval(() => this.on && this.set(), 200); }
  /** Called with every screen. True if the phone has just become a remote again. */
  use(on) { const back = this.on && !on; this.on = !!on; if (on && !this.was) this.mo.centre(); this.was = on; this.set(); return back; }
  set() { const r = this.mo.roll; if (r) this.way = r; const w = this.on && tall.matches ? this.way : 0; if (w !== this.mo.side) { this.mo.side = w; this.mo.centre(); } const c = document.body.classList; c.toggle('side', this.on); c.toggle('turn', !!w); c.toggle('turnb', w < 0); }
  /** A drag on the glass, as the person holding it sees it. */
  drag(dx, dy) { const w = this.mo.side; return w > 0 ? [dy, -dx] : w < 0 ? [-dy, dx] : [dx, dy]; }
}
export const TURN = '<svg viewBox="0 0 120 76" aria-hidden="true"><g class="ph"><rect x="41" y="5" width="38" height="66" rx="7" fill="#14110d" stroke="#d9cdae" stroke-width="4"/><path d="M54 62h12" stroke="#e3a81b" stroke-width="4" stroke-linecap="round"/></g></svg>';
