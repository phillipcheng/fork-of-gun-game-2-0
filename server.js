// Fork of Gun Game 2.0 — authoritative Node simulation.
// Scaffolded stub — replace with real mechanics. The platform drives this via
//   game.setInput(slot, input) / game.tick(dt) / game.snapshot()

const W = 1024, H = 640;

function emptyInput(){ return { up:0, down:0, left:0, right:0, action:0 }; }

export class Game {
  constructor(){ this.reset(); }

  reset(){
    const keepNames = this.players ? this.players.map(p => p.name) : [null, null];
    this.players = [
      { id: 0, name: keepNames[0] || 'Player 1', active: true, alive: true,
        x: W/2 - 80, y: H/2, color: '#7ec8ff', score: 0 },
      { id: 1, name: keepNames[1] || 'Player 2', active: true, alive: true,
        x: W/2 + 80, y: H/2, color: '#ffae6c', score: 0 }
    ];
    this.inputs = [emptyInput(), emptyInput()];
    this.events = [];
    this.time = 0;
    this.winner = -1;
    this.running = true;
  }

  setInput(slot, input){
    if (slot < 0 || slot >= this.players.length) return;
    this.inputs[slot] = {
      up: !!input.up | 0, down: !!input.down | 0,
      left: !!input.left | 0, right: !!input.right | 0,
      action: !!input.action | 0
    };
  }
  clearInput(slot){ this.inputs[slot] = emptyInput(); }
  setName(slot, name){ if (this.players[slot]) this.players[slot].name = String(name || '').slice(0, 16) || 'P' + (slot+1); }
  setActive(slot, active){
    const p = this.players[slot]; if (!p) return;
    p.active = !!active; p.alive = !!active;
  }

  tick(dt){
    if (!this.running) return;
    this.time += dt;
    const speed = 4;
    for (const p of this.players){
      if (!p.active) continue;
      const i = this.inputs[p.id];
      if (i.right) p.x += speed;
      if (i.left)  p.x -= speed;
      if (i.down)  p.y += speed;
      if (i.up)    p.y -= speed;
      p.x = Math.max(16, Math.min(W - 16, p.x));
      p.y = Math.max(16, Math.min(H - 16, p.y));
    }
  }

  snapshot(){
    const snap = {
      t: 'state', time: this.time,
      running: this.running, winner: this.winner,
      players: this.players.map(p => ({ ...p })),
      events: this.events
    };
    this.events = [];
    return snap;
  }
}
