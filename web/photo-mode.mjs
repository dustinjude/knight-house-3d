// Knight House Live UCF Snap / Story Camera Mode.
// Captures the live 3D WebGL canvas into a stylized Polaroid / UCF geo-filter card with reactive crew comments!

const SNAPS_KEY = 'knight_house_snaps_v1';

export function createPhotoMode({glCanvas, renderNow, getContextInfo}) {
  let snaps = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SNAPS_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  })();

  function generateCrewComment(ctx) {
    if (ctx.roomHint.includes('Garage')) {
      return {author: 'Trevor (Bed 5)', text: 'Yo tag me in that garage shot—pong rematch is NEXT! 🏆'};
    }
    if (ctx.lightingPreset === '11PM_Rager_Night') {
      return {author: 'Roddy (Bed 4)', text: '14431 looking like a downtown Orlando club rn 🔥🎧'};
    }
    if (ctx.roomHint.includes('Balcony') || ctx.roomHint.includes('Lanai')) {
      return {author: 'Melanie & Lianna', text: 'Obsessed with the backyard string lights!! Sending to the whole group chat 💛'};
    }
    if (ctx.roomHint.includes('Movie')) {
      return {author: 'Taran (Bed 2)', text: '120" UCF cinema nights hit different 🎬'};
    }
    return {author: 'Kelsey (Homeowner)', text: 'Frame this one!! 14431 Stamford Cir looking iconic ✨'};
  }

  function captureSnap() {
    renderNow();
    const ctxInfo = getContextInfo();
    const out = document.createElement('canvas');
    out.width = 540;
    out.height = 720;
    const c = out.getContext('2d');

    // Dark luxury Polaroid frame
    c.fillStyle = '#0d1220';
    c.fillRect(0, 0, out.width, out.height);

    // Draw centered aspect-cropped 3D WebGL frame
    const pad = 22;
    const imgW = out.width - pad * 2;
    const imgH = 540;
    const srcW = glCanvas.width || 440;
    const srcH = glCanvas.height || 956;
    const srcAspect = srcW / srcH;
    const dstAspect = imgW / imgH;
    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcAspect > dstAspect) {
      sw = srcH * dstAspect;
      sx = (srcW - sw) * 0.5;
    } else {
      sh = srcW / dstAspect;
      sy = (srcH - sh) * 0.35;
    }
    c.drawImage(glCanvas, sx, sy, sw, sh, pad, pad, imgW, imgH);

    // UCF Geo-Filter Top Pill inside photo
    c.fillStyle = 'rgba(10, 14, 24, 0.72)';
    c.fillRect(pad + 12, pad + 12, 248, 34);
    c.strokeStyle = 'rgba(240, 194, 75, 0.8)';
    c.lineWidth = 1.5;
    c.strokeRect(pad + 12, pad + 12, 248, 34);
    c.fillStyle = '#f0c24b';
    c.font = '800 13px -apple-system, BlinkMacSystemFont, sans-serif';
    c.fillText(`📍 14431 STAMFORD CIR · ${ctxInfo.timeLabel}`, pad + 22, pad + 34);

    // Polaroid Bottom Caption & Crew Comment
    const comment = generateCrewComment(ctxInfo);
    c.fillStyle = '#f2f5fb';
    c.font = '800 18px -apple-system, BlinkMacSystemFont, sans-serif';
    c.fillText(`KNIGHT HOUSE · ${ctxInfo.roomHint.toUpperCase()}`, pad, 600);
    c.fillStyle = '#38e8ff';
    c.font = '700 13px -apple-system, BlinkMacSystemFont, sans-serif';
    c.fillText(`${comment.author}: "${comment.text.slice(0, 56)}"`, pad, 632);
    c.fillStyle = '#98a6bf';
    c.font = '600 12px -apple-system, BlinkMacSystemFont, sans-serif';
    c.fillText(`Party ${ctxInfo.partyEnergy} · Kelsey ${ctxInfo.kelseyPatience} · UCF East Orlando`, pad, 662);
    c.fillStyle = '#f0c24b';
    c.fillRect(pad, 682, imgW, 4);

    const dataUrl = out.toDataURL('image/jpeg', 0.86);
    const snap = {
      id: `SNAP-${Date.now().toString().slice(-4)}`,
      time: ctxInfo.timeLabel,
      room: ctxInfo.roomHint,
      comment,
      dataUrl,
    };
    snaps.unshift(snap);
    if (snaps.length > 8) snaps = snaps.slice(0, 8);
    try { localStorage.setItem(SNAPS_KEY, JSON.stringify(snaps)); } catch {}
    return snap;
  }

  return {
    captureSnap,
    getSnaps: () => snaps,
    clearSnaps() {
      snaps = [];
      try { localStorage.removeItem(SNAPS_KEY); } catch {}
    },
  };
}
