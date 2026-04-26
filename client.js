// Fork of Gun Game 2.0 — browser renderer (scaffolded stub).
// Receives snapshots from the server and draws them. Replace with a real
// renderer as the game grows.

export async function init(ctx){
  const canvas = ctx.canvas;
  const cc = canvas.getContext('2d');
  canvas.width = 1024; canvas.height = 640;
  fit();
  window.addEventListener('resize', fit);
  function fit(){
    const mw = window.innerWidth - 20, mh = window.innerHeight - 20;
    const s = Math.min(mw / 1024, mh / 640, 1);
    canvas.style.width = (1024 * s) + 'px';
    canvas.style.height = (640 * s) + 'px';
  }

  const keys = Object.create(null);
  const onDown = (e) => { keys[e.key.toLowerCase()] = true; if (['w','a','s','d',' '].includes(e.key.toLowerCase()) || e.key.startsWith('Arrow')) e.preventDefault(); };
  const onUp = (e) => { keys[e.key.toLowerCase()] = false; };
  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);

  let seq = 0, lastSent = null, last = 0;
  function sendInput(){
    const inp = {
      up:    keys['w'] || keys['arrowup']    ? 1 : 0,
      down:  keys['s'] || keys['arrowdown']  ? 1 : 0,
      left:  keys['a'] || keys['arrowleft']  ? 1 : 0,
      right: keys['d'] || keys['arrowright'] ? 1 : 0,
      action: keys[' '] ? 1 : 0
    };
    const now = performance.now();
    const same = lastSent && Object.keys(inp).every(k => inp[k] === lastSent[k]);
    if (!same || now - last > 200) {
      seq++; ctx.send({ t: 'input', seq, ...inp });
      lastSent = inp; last = now;
    }
  }

  let latest = null, running = true;
  function loop(){
    if (!running) return;
    sendInput();
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  function render(){
    cc.fillStyle = '#0a0a15';
    cc.fillRect(0, 0, 1024, 640);
    cc.strokeStyle = 'rgba(100,60,100,0.08)';
    for (let x = 0; x < 1024; x += 64) { cc.beginPath(); cc.moveTo(x,0); cc.lineTo(x,640); cc.stroke(); }
    for (let y = 0; y < 640; y += 64) { cc.beginPath(); cc.moveTo(0,y); cc.lineTo(1024,y); cc.stroke(); }

    cc.fillStyle = '#ffd166';
    cc.textAlign = 'center';
    cc.font = 'bold 28px Georgia';
    cc.fillText("Fork of Gun Game 2.0", 512, 80);
    cc.fillStyle = '#888'; cc.font = '13px Georgia';
    cc.fillText('Scaffold — edit this game with Claude in SYSTEM DEV', 512, 108);

    if (latest) {
      for (const p of latest.players) {
        if (!p.active) continue;
        cc.fillStyle = p.color;
        cc.beginPath(); cc.arc(p.x, p.y, 18, 0, Math.PI*2); cc.fill();
        cc.strokeStyle = '#fff'; cc.lineWidth = 2; cc.stroke();
        cc.fillStyle = '#fff'; cc.font = 'bold 12px Georgia';
        cc.fillText(p.name, p.x, p.y - 26);
      }
    }
    cc.fillStyle = '#567'; cc.font = '11px Georgia';
    cc.fillText('WASD / Arrow keys to move', 512, 624);
  }

  return {
    onState(snap){ latest = snap; },
    onRoomUpdate(_r){},
    destroy(){
      running = false;
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('resize', fit);
    }
  };
}
