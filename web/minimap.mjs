// Interactive 14431 Stamford Cir Tactical Minimap & Tap-to-Teleport Radar for Knight House.
// World coordinates: X in [-11, 13], Z in [-18.5, 11] (North = -Z backyard/lanai, South = +Z front driveway).

const ROOM_BOXES_F1 = [
  {label: 'GARAGE\nPONG', x: 6.2, z: -2.0, w: 5.2, d: 8.8, room: 'garage', color: 'rgba(240,194,75,0.22)'},
  {label: 'KITCHEN', x: 1.5, z: -3.2, w: 4.7, d: 5.5, room: 'kitchen', color: 'rgba(56,232,255,0.16)'},
  {label: 'DJ / LIVING', x: -4.6, z: -6.0, w: 6.1, d: 6.4, room: 'living', color: 'rgba(255,61,127,0.20)'},
  {label: 'LANAI & YARD', x: -6.8, z: -16.8, w: 12.6, d: 9.8, room: 'lanai', color: 'rgba(56,229,156,0.18)'},
  {label: 'ENTRY', x: -5.0, z: 1.2, w: 6.5, d: 5.2, room: 'exterior', color: 'rgba(255,255,255,0.08)'},
];

const ROOM_BOXES_F2 = [
  {label: '2F BALCONY', x: -7.2, z: -10.5, w: 12.6, d: 3.8, room: 'balcony', color: 'rgba(56,232,255,0.24)'},
  {label: 'MOVIE 120"', x: -5.4, z: -6.0, w: 4.0, d: 4.6, room: 'movie', color: 'rgba(255,61,127,0.22)'},
  {label: 'MASTER\nKELSEY', x: -8.6, z: -5.5, w: 3.2, d: 6.5, room: 'kelsey', color: 'rgba(240,194,75,0.22)'},
  {label: 'DUSTIN\nBED 3', x: 2.0, z: -5.5, w: 4.2, d: 4.6, room: 'dustin', color: 'rgba(56,229,156,0.22)'},
];

export function createMinimap({canvas, onSelectRoom}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Map world X [-10.5, 12.5] -> [8, W-8], Z [-18, 9.5] -> [8, H-8]
  const minX = -10.5, maxX = 12.5;
  const minZ = -18.0, maxZ = 9.5;
  const toPx = (wx, wz) => ({
    x: 8 + ((wx - minX) / (maxX - minX)) * (W - 16),
    y: 8 + ((wz - minZ) / (maxZ - minZ)) * (H - 16),
  });
  const toWorld = (px, py) => ({
    x: minX + ((px - 8) / (W - 16)) * (maxX - minX),
    z: minZ + ((py - 8) / (H - 16)) * (maxZ - minZ),
  });

  let lastFloor = 1;

  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    const w = toWorld(px, py);
    const boxes = lastFloor === 2 ? ROOM_BOXES_F2 : ROOM_BOXES_F1;
    for (const b of boxes) {
      if (w.x >= b.x && w.x <= b.x + b.w && w.z >= b.z && w.z <= b.z + b.d) {
        onSelectRoom?.(b.room);
        return;
      }
    }
    onSelectRoom?.(lastFloor === 2 ? 'balcony' : 'lanai');
  });

  return {
    draw({playerPos, playerYaw, castActors, grizzlyPos, sceneAnchors, completedScenes, forensicClues = [], morningActive = false}) {
      lastFloor = playerPos.y > 3.2 ? 2 : 1;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = morningActive ? 'rgba(26, 22, 14, 0.92)' : 'rgba(10, 14, 24, 0.92)';
      ctx.fillRect(0, 0, W, H);

      const boxes = lastFloor === 2 ? ROOM_BOXES_F2 : ROOM_BOXES_F1;
      for (const b of boxes) {
        const p0 = toPx(b.x, b.z);
        const p1 = toPx(b.x + b.w, b.z + b.d);
        ctx.fillStyle = b.color;
        ctx.fillRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);

        ctx.font = '700 8px -apple-system, sans-serif';
        ctx.fillStyle = 'rgba(242,245,251,0.78)';
        ctx.textAlign = 'center';
        const lines = b.label.split('\n');
        const cx = (p0.x + p1.x) * 0.5;
        const cy = (p0.y + p1.y) * 0.5 - (lines.length - 1) * 4;
        lines.forEach((ln, idx) => ctx.fillText(ln, cx, cy + idx * 9));
      }

      // Morning-After Forensic Evidence diamond markers OR Story scene markers
      if (morningActive && forensicClues?.length) {
        for (const ev of forensicClues) {
          if (lastFloor !== 1) continue;
          const pt = toPx(Math.max(minX, Math.min(maxX, ev.pos[0])), Math.max(minZ, Math.min(maxZ, ev.pos[2])));
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = ev.cleaned ? '#38e59c' : '#ff3d7f';
          ctx.fillRect(-3.8, -3.8, 7.6, 7.6);
          ctx.strokeStyle = '#f0c24b';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-3.8, -3.8, 7.6, 7.6);
          ctx.restore();
        }
      } else {
        for (const [sid, anc] of Object.entries(sceneAnchors || {})) {
          const isF2 = anc.pos[1] > 3.2;
          if ((lastFloor === 2) !== isF2) continue;
          const pt = toPx(anc.pos[0], anc.pos[2]);
          const done = completedScenes?.has?.(sid);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = done ? '#38e59c' : '#f0c24b';
          ctx.fill();
          ctx.strokeStyle = '#0a0e17';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // 3D Cast dots (cyan)
      for (const actor of castActors?.values?.() || []) {
        const pt = toPx(actor.group.position.x, actor.group.position.z);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#38e8ff';
        ctx.fill();
      }

      // Grizzly dot (amber)
      if (grizzlyPos && lastFloor === 1) {
        const gp = toPx(grizzlyPos.x, grizzlyPos.z);
        ctx.beginPath();
        ctx.arc(gp.x, gp.y, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffa940';
        ctx.fill();
      }

      // Player directional arrow (white/gold)
      const pp = toPx(Math.max(minX, Math.min(maxX, playerPos.x)), Math.max(minZ, Math.min(maxZ, playerPos.z)));
      ctx.save();
      ctx.translate(pp.x, pp.y);
      ctx.rotate(-playerYaw);
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(4.5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-4.5, 5);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#f0c24b';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Floor indicator badge
      ctx.font = '800 9px -apple-system, sans-serif';
      ctx.fillStyle = '#f0c24b';
      ctx.textAlign = 'left';
      ctx.fillText(morningActive ? `SAT AM · FL ${lastFloor}` : `14431 · FLOOR ${lastFloor} (TAP)`, 7, H - 6);
    },
  };
}
