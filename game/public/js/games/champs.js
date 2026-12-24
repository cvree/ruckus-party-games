export class Champs { static info = { name: 'Champs', tag: '' }; constructor(S) { this.S = S; } async play() { await this.S.wait(1); } }
