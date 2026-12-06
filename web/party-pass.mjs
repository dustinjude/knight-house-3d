// Pass-the-Phone Party Mode ("3-Round UCF Gauntlet") for Knight House on iPhone 18 Pro Max.
// Hotseat multiplayer across Beer Pong -> Neon DJ Deck -> East Orlando Run with ranked podium & Group Chat broadcast!

const ROUNDS = [
  {kind: 'pong', label: 'Round 1/3 · 3-Car Garage Beer Pong', short: 'Beer Pong'},
  {kind: 'dj', label: 'Round 2/3 · Living Room Neon DJ Deck', short: 'Neon DJ'},
  {kind: 'drive', label: 'Round 3/3 · East Orlando Drive Run', short: 'Drive Run'},
];

export function createPartyPassController({modalEl, titleEl, bodyEl, onLaunchMiniGame, onFinishParty}) {
  let active = false;
  let phase = 'setup'; // 'setup' | 'handoff' | 'podium'
  let players = ['Dustin', 'Taran', 'Roddy', 'Melanie'];
  let scores = [0, 0, 0, 0];
  let roundIdx = 0;
  let playerIdx = 0;
  let lastTurnNote = '';

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  }

  function renderScoreboardRows() {
    const rows = players.map((name, i) => ({name, score: scores[i] || 0, cur: phase === 'handoff' && i === playerIdx}));
    rows.sort((a, b) => b.score - a.score);
    return rows.map((r, rank) => `
      <div class="cast-card" style="${r.cur ? 'border-color:var(--gold);background:rgba(240,194,75,0.12);' : ''}">
        <div class="cast-top">
          <span class="cast-name">${rank === 0 ? '👑 ' : `#${rank + 1} `}${esc(r.name)}</span>
          <span class="badge ${rank === 0 ? 'gold' : ''}">${r.score} pts</span>
        </div>
      </div>
    `).join('');
  }

  function render() {
    if (!bodyEl) return;
    if (phase === 'setup') {
      if (titleEl) titleEl.textContent = 'PASS-THE-PHONE PARTY MODE';
      bodyEl.innerHTML = `
        <div class="cast-stats" style="margin-bottom:8px">
          Pass your iPhone around the room for a <b>3-Round UCF Gauntlet</b> (Beer Pong → Neon DJ Deck → East Orlando Drive). Highest total score takes the 14431 Crown!
        </div>
        <div class="car-grid" style="margin-bottom:10px;">
          ${players.map((p, i) => `
            <input class="party-name-in" data-pidx="${i}" value="${esc(p)}" placeholder="Player ${i + 1}"
              style="background:rgba(255,255,255,0.08);border:1px solid var(--border);color:var(--text);border-radius:10px;padding:8px;font-size:12px;font-weight:700;" />
          `).join('')}
        </div>
        <button class="nitro-btn" id="btnStartPartyGauntlet">Start 3-Round UCF Gauntlet 🏆</button>
      `;
      bodyEl.querySelector('#btnStartPartyGauntlet')?.addEventListener('click', () => {
        const vals = [...bodyEl.querySelectorAll('.party-name-in')].map(el => el.value.trim()).filter(Boolean);
        players = vals.length >= 2 ? vals : ['Dustin', 'Taran'];
        scores = players.map(() => 0);
        roundIdx = 0;
        playerIdx = 0;
        lastTurnNote = '';
        active = true;
        phase = 'handoff';
        render();
      });
      return;
    }

    if (phase === 'handoff') {
      const round = ROUNDS[roundIdx];
      const curPlayer = players[playerIdx];
      if (titleEl) titleEl.textContent = round.label.toUpperCase();
      bodyEl.innerHTML = `
        <div style="text-align:center;padding:12px 8px;border-radius:14px;background:linear-gradient(135deg, rgba(240,194,75,0.20), rgba(255,61,127,0.18));border:1px solid rgba(240,194,75,0.6);margin-bottom:10px;">
          <div style="font-size:11px;font-weight:800;color:var(--cyan);letter-spacing:0.8px;">PASS THE PHONE TO</div>
          <div style="font-size:24px;font-weight:900;color:var(--gold);margin:4px 0;">${esc(curPlayer.toUpperCase())}</div>
          <div style="font-size:12px;color:var(--text);">${esc(round.label)}</div>
          ${lastTurnNote ? `<div style="font-size:11px;color:#38e59c;margin-top:5px;">Last turn: ${esc(lastTurnNote)}</div>` : ''}
        </div>
        <div style="margin-bottom:10px;">${renderScoreboardRows()}</div>
        <button class="nitro-btn" id="btnPlayTurn">I Have the Phone — Play ${esc(round.short)}!</button>
      `;
      bodyEl.querySelector('#btnPlayTurn')?.addEventListener('click', () => {
        modalEl?.classList.remove('open');
        onLaunchMiniGame?.(round.kind, curPlayer);
      });
      return;
    }

    // phase === 'podium'
    const ranked = players.map((name, i) => ({name, score: scores[i] || 0})).sort((a, b) => b.score - a.score);
    const champ = ranked[0];
    if (titleEl) titleEl.textContent = '14431 STAMFORD CIR CHAMPION CROWNED!';
    bodyEl.innerHTML = `
      <div style="text-align:center;padding:12px 8px;border-radius:14px;background:rgba(240,194,75,0.18);border:1px solid var(--gold);margin-bottom:10px;">
        <div style="font-size:11px;font-weight:800;color:var(--gold);letter-spacing:1px;">🏆 UNDISPUTED KNIGHT HOUSE MVP</div>
        <div style="font-size:24px;font-weight:900;color:#fff;margin:4px 0;">${esc(champ.name)} (${champ.score} pts)</div>
        <div style="font-size:12px;color:var(--cyan);">Victory broadcast to UCF Group Chat!</div>
      </div>
      <div style="margin-bottom:10px;">${renderScoreboardRows()}</div>
      <div class="ending-actions">
        <button id="btnPartyAgain">Play Again</button>
        <button class="primary" id="btnPartyDone">Back to Party</button>
      </div>
    `;
    bodyEl.querySelector('#btnPartyAgain')?.addEventListener('click', () => {
      phase = 'setup';
      active = false;
      render();
    });
    bodyEl.querySelector('#btnPartyDone')?.addEventListener('click', () => close());
  }

  function open() {
    phase = active ? phase : 'setup';
    render();
    modalEl?.classList.add('open');
  }

  function close() {
    modalEl?.classList.remove('open');
    if (phase === 'podium') active = false;
  }

  function recordScore(points, detail = '') {
    if (!active || phase !== 'handoff') return false;
    const pts = Math.max(0, Math.round(Number(points) || 0));
    const curPlayer = players[playerIdx];
    scores[playerIdx] = (scores[playerIdx] || 0) + pts;
    lastTurnNote = `${curPlayer} scored +${pts} pts${detail ? ` (${detail})` : ''}`;

    playerIdx++;
    if (playerIdx >= players.length) {
      playerIdx = 0;
      roundIdx++;
    }
    if (roundIdx >= ROUNDS.length) {
      phase = 'podium';
      const ranked = players.map((name, i) => ({name, score: scores[i] || 0})).sort((a, b) => b.score - a.score);
      onFinishParty?.({champion: ranked[0], ranked});
    }
    render();
    modalEl?.classList.add('open');
    return true;
  }

  function demoLeaderboardForQa() {
    active = true;
    phase = 'handoff';
    players = ['Dustin', 'Taran', 'Roddy', 'Melanie'];
    scores = [460, 390, 345, 420];
    roundIdx = 1;
    playerIdx = 1;
    lastTurnNote = 'Dustin scored +460 pts (6/6 Pong)';
    render();
    modalEl?.classList.add('open');
    return {players, scores, round: ROUNDS[roundIdx].short};
  }

  return {
    open,
    close,
    isActive: () => active,
    recordScore,
    demoLeaderboardForQa,
  };
}
