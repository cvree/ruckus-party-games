export class Enemy { static info = { name: 'Enemy', tag: '' }; constructor(S) { this.S = S; } async play() { await this.S.wait(1); } }
