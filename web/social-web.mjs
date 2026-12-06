// Interactive 36-Cast Live Relationship Web Visualizer for Knight House (shows Dustin center, House Residents,
// Main Crew, Dustin's Other Group, Melanie/Lianna Sister Alliance bond, and real-time Trust/Drama edge colors!).

export function renderSocialWeb(canvas, gameState, selectedId, onSelect, gossipEdges = []) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Dark radar background
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.58);
  bg.addColorStop(0, '#141d34');
  bg.addColorStop(1, '#090d18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Orbit guide rings
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (const r of [64, 126, 162]) {
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const all = Object.values(gameState.relationships || {});
  const cx = W * 0.5;
  const cy = H * 0.5;
  const nodes = new Map();

  // Position Dustin center, House Residents + Grizzly inner ring, Dustin's Group right pink cluster, Main Crew outer ring
  const residents = all.filter(c => c.isResident && !c.isPlayer);
  const dustinCrew = all.filter(c => c.group === 'dustin_other_group');
  const mainOuter = all.filter(c => !c.isResident && c.group === 'main_house_crew');

  const dustin = all.find(c => c.isPlayer);
  if (dustin) nodes.set(dustin.id, {c: dustin, x: cx, y: cy, r: 14, col: '#f0c24b'});

  residents.forEach((c, i) => {
    const a = (i / Math.max(1, residents.length)) * Math.PI * 2 - Math.PI / 2;
    nodes.set(c.id, {c, x: cx + Math.cos(a) * 64, y: cy + Math.sin(a) * 64, r: c.isOwner ? 11 : 9, col: c.species === 'dog' ? '#ffa940' : '#38e8ff'});
  });

  dustinCrew.forEach((c, i) => {
    const a = -0.78 + (i / Math.max(1, dustinCrew.length - 1)) * 1.56;
    nodes.set(c.id, {c, x: cx + Math.cos(a) * 128, y: cy + Math.sin(a) * 128, r: 9.5, col: '#ff5e92'});
  });

  mainOuter.forEach((c, i) => {
    const a = 0.92 + (i / Math.max(1, mainOuter.length)) * (Math.PI * 2 - 1.84);
    nodes.set(c.id, {c, x: cx + Math.cos(a) * 156, y: cy + Math.sin(a) * 156, r: 6.2, col: '#69b8ff'});
  });

  // Draw live trust/drama bonds from Dustin to residents & Dustin's group
  for (const n of nodes.values()) {
    if (n.c.isPlayer) continue;
    const important = n.c.isResident || n.c.group === 'dustin_other_group' || n.c.id === selectedId;
    if (!important) continue;
    const isDrama = n.c.drama >= 35 || n.c.trust < 55;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(n.x, n.y);
    ctx.strokeStyle = isDrama
      ? 'rgba(255, 61, 127, 0.65)'
      : n.c.trust >= 80
        ? 'rgba(56, 229, 156, 0.55)'
        : 'rgba(56, 232, 255, 0.25)';
    ctx.lineWidth = n.c.id === selectedId ? 2.8 : 1.3;
    ctx.stroke();
  }

  // Draw Live Gossip Engine multi-hop rumor arcs
  if (Array.isArray(gossipEdges) && gossipEdges.length) {
    ctx.save();
    ctx.setLineDash([5, 4]);
    for (const e of gossipEdges) {
      const a = nodes.get(e.from);
      const b = nodes.get(e.to);
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx + (a.x - b.x) * 0.12, cy - 18, b.x, b.y);
      ctx.strokeStyle = e.severity >= 2 ? '#ffb84d' : '#f0c24b';
      ctx.shadowColor = '#f0c24b';
      ctx.shadowBlur = 7;
      ctx.lineWidth = 2.1;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Highlight glowing Melanie <-> Lianna Sister Alliance bond!
  const mel = nodes.get('melanie');
  const lia = nodes.get('lianna');
  if (mel && lia) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mel.x, mel.y);
    ctx.lineTo(lia.x, lia.y);
    ctx.strokeStyle = '#ff3d7f';
    ctx.shadowColor = '#ff3d7f';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();
  }

  // Draw Nodes + Key Labels
  for (const n of nodes.values()) {
    const isSel = n.c.id === selectedId;
    ctx.beginPath();
    ctx.arc(n.x, n.y, isSel ? n.r + 3 : n.r, 0, Math.PI * 2);
    ctx.fillStyle = n.col;
    ctx.fill();
    ctx.strokeStyle = isSel ? '#ffffff' : '#0a0e17';
    ctx.lineWidth = isSel ? 2.5 : 1.5;
    ctx.stroke();

    if (n.c.isPlayer || n.c.isResident || n.c.group === 'dustin_other_group' || isSel) {
      ctx.font = isSel ? '800 10px sans-serif' : '700 9px sans-serif';
      ctx.fillStyle = '#f2f5fb';
      ctx.textAlign = 'center';
      const shortName = n.c.displayTag.split(' ')[0];
      ctx.fillText(shortName, n.x, n.y - n.r - 4);
    }
  }

  // Legend
  ctx.font = '700 9.5px -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0c24b';
  ctx.fillText('● You (Center)', 10, 16);
  ctx.fillStyle = '#38e8ff';
  ctx.fillText('● 14431 Residents', 10, 29);
  ctx.fillStyle = '#ff5e92';
  ctx.fillText('● Dustin\'s Crew (Sister Bond)', 10, 42);
  if (gossipEdges?.length) {
    ctx.fillStyle = '#ffb84d';
    ctx.fillText(`╌ Live Gossip Hops (${gossipEdges.length})`, 10, 55);
  }

  canvas.onclick = e => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    let best = null;
    let bestD = 22;
    for (const n of nodes.values()) {
      const d = Math.hypot(px - n.x, py - n.y);
      if (d < bestD) { bestD = d; best = n.c; }
    }
    if (best) onSelect?.(best.id);
  };
}
