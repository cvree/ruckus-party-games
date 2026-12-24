export class Damage { static info = { name: 'Damage', tag: '' }; constructor(S) { this.S = S; } async play() { await this.S.wait(1); } }
