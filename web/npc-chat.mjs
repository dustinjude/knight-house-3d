// Knight House — Interactive 1-on-1 Live NPC Conversation Engine
// Context-aware UCF crew chat with cast_seed personality, active rumors, Melanie/Lianna Sister Alliance,
// browser SpeechSynthesis Voice TTS, and optional local Mac M5 Max Ollama (llama3.3:70b) bridge.

const OLLAMA_KEY = 'knight_house_ollama_url_v1';

const TOPIC_PROMPTS = [
  {id: 'vibe', label: 'How’s the party? 🎉', text: 'How are you liking the vibe at 14431 tonight?'},
  {id: 'gossip', label: 'Any drama? 🗣️', text: 'Be honest—what’s the latest house gossip right now?'},
  {id: 'crew', label: 'Hit the DJ floor 🎧', text: 'Come over to the Living Room DJ booth, we’re about to drop a track!'},
  {id: 'drive', label: 'Cocoa Beach run? 🚗', text: 'Thinking about a late-night Wawa or SR-528 Cocoa Beach run later—you in?'},
];

export function createNpcChatEngine({
  getState,
  getCastSeed,
  getGossipEngine,
  getRoomHint,
  getTimeSlot,
  onConversationEffect,
}) {
  let ollamaUrl = (() => {
    try { return localStorage.getItem(OLLAMA_KEY) || ''; } catch { return ''; }
  })();
  let voiceEnabled = false;
  const histories = new Map(); // actorId -> [{sender, text, isPlayer, time}]

  function getHistory(actorId) {
    if (!histories.has(actorId)) histories.set(actorId, []);
    return histories.get(actorId);
  }

  function resolveProfile(actor, castId) {
    const seed = getCastSeed?.();
    const chars = seed?.characters || [];
    const found = chars.find(c => c.id === castId) || chars.find(c => actor?.label?.toLowerCase().includes(c.name.toLowerCase()));
    const state = getState?.();
    const rel = found ? state?.relationships?.[found.id] : null;
    return {
      id: found?.id || actor?.id || 'crew',
      name: found?.name || actor?.label || 'UCF Crew',
      role: found?.role || actor?.sub || 'UCF Party Crew',
      group: found?.group || 'ucf_crew',
      traits: Array.isArray(found?.traits) ? found.traits : ['social', 'spontaneous'],
      affinity: rel?.affinity ?? 65,
      trust: rel?.trust ?? 60,
      drama: rel?.drama ?? 15,
    };
  }

  function speakLine(text) {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}]/gu, ''));
      u.rate = 1.06;
      u.pitch = 1.04;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function buildSmartLocalReply(profile, actor, userText) {
    const q = String(userText || '').toLowerCase();
    const state = getState?.() || {meters: {partyEnergy: 50, houseHeat: 20, kelseyPatience: 80}};
    const room = getRoomHint?.() || '14431 Stamford Cir';
    const time = getTimeSlot?.()?.time || '9:30 PM';
    const gossip = getGossipEngine?.();
    const rumors = gossip?.getActiveRumors?.() || [];
    const topRumor = rumors[0];

    let reply = '';
    let effect = {affinityDelta: 3, partyDelta: 2, heatDelta: 0, tag: 'CHAT 💬'};

    if (/gossip|drama|rumor|tea|secret|who|melanie|lianna|kelsey/.test(q)) {
      if (topRumor) {
        reply = `Okay don't say I told you, but "${topRumor.text}" has already bounced across ${topRumor.hops || 1} people tonight. ${profile.id === 'melanie' || profile.id === 'lianna' ? 'Me and my sister already compared notes on it too.' : 'Keep an eye on the Social Web tab!'}`;
      } else {
        reply = `Honestly it's been weirdly chill so far for ${time}, though Kelsey's patience is at ${state.meters.kelseyPatience} so nobody better park on the St. Augustine grass.`;
      }
      effect = {affinityDelta: 4, partyDelta: 1, heatDelta: 2, tag: 'TEA 🗣️'};
    } else if (/dj|dance|music|song|track|bass|floor|party|vibe/.test(q)) {
      reply = state.meters.partyEnergy >= 65
        ? `Are you kidding?! The Living Room bass is shaking the whole downstairs—I'm 100% down to hit the DJ floor right now! 🔥`
        : `The ${room} vibe is heating up fast! Drop a track on the Neon DJ Deck and I'll bring everyone over.`;
      effect = {affinityDelta: 5, partyDelta: 6, heatDelta: 3, tag: 'PARTY 🎧'};
    } else if (/drive|car|beach|cocoa|wawa|528|ucf|tailgate|run/.test(q)) {
      reply = `Say less! Grab the keys to the FJ Cruiser or the E46 M3—a late-night Alafaya Wawa + SR-528 Cocoa Beach run sounds legendary. 🚗🌊`;
      effect = {affinityDelta: 5, partyDelta: 4, heatDelta: 0, tag: 'ROADTRIP 🚗'};
    } else if (/pong|garage|cup|game|play/.test(q)) {
      reply = `You think you can beat me on the new black-and-gold Knight House pong table in the 3-car garage? Winner gets DJ aux rights! 🏓`;
      effect = {affinityDelta: 4, partyDelta: 5, heatDelta: 1, tag: 'PONG 🏓'};
    } else if (/snap|photo|pic|pose|selfie/.test(q)) {
      reply = `Wait—let me fix my hair first! Hit the Polaroid Snap button and tap Crew Pose, we're getting the whole squad in frame. 📸`;
      effect = {affinityDelta: 4, partyDelta: 3, heatDelta: 0, tag: 'SNAP 📸'};
    } else if (/sorry|chill|quiet|clean|help|kelsey/.test(q)) {
      reply = `Respect for looking out for the house. Let's keep the HOA heat (${state.meters.houseHeat}) down so we don't get shut down before 1 AM.`;
      effect = {affinityDelta: 6, partyDelta: 0, heatDelta: -4, tag: 'CHILL 💛'};
    } else {
      const openers = [
        `Haha I was literally just saying that! ${room} is the best spot at 14431 right now.`,
        `For real though, tonight already feels like a core UCF memory—and it's only ${time}.`,
        `Wait I'm so glad we caught up! You've got the whole house buzzing tonight.`,
      ];
      reply = openers[(profile.name.length + q.length) % openers.length];
    }

    return {reply, effect, source: 'local-persona'};
  }

  async function tryLocalOllama(profile, actor, userText) {
    if (!ollamaUrl) return null;
    try {
      const state = getState?.();
      const sys = `You are ${profile.name} (${profile.role}) at a UCF college house party at 14431 Stamford Cir in East Orlando. Traits: ${profile.traits.join(', ')}. Relationship with Dustin: affinity ${profile.affinity}/100. Current party energy: ${state?.meters?.partyEnergy ?? 50}. Reply in 1-2 natural, charismatic sentences.`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(`${ollamaUrl.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        signal: ctrl.signal,
        body: JSON.stringify({
          model: 'llama3.3:70b',
          stream: false,
          messages: [
            {role: 'system', content: sys},
            {role: 'user', content: userText},
          ],
        }),
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const content = data?.message?.content?.trim();
      if (!content) return null;
      return {reply: content, effect: {affinityDelta: 4, partyDelta: 3, heatDelta: 0, tag: 'OLLAMA 70B 🧠'}, source: 'ollama-70b'};
    } catch {
      return null;
    }
  }

  async function sendMessage(actor, castId, userText) {
    const clean = String(userText || '').trim();
    if (!clean) return null;
    const profile = resolveProfile(actor, castId);
    const time = getTimeSlot?.()?.time || '9:30 PM';
    const hist = getHistory(actor.id);
    hist.push({sender: 'Dustin', text: clean, isPlayer: true, time});

    const llmRes = await tryLocalOllama(profile, actor, clean);
    const result = llmRes || buildSmartLocalReply(profile, actor, clean);
    hist.push({sender: profile.name, text: result.reply, isPlayer: false, time, source: result.source});
    if (hist.length > 24) hist.splice(0, hist.length - 24);

    speakLine(result.reply);
    onConversationEffect?.({actor, profile, userText: clean, ...result});
    return {profile, history: [...hist], ...result};
  }

  return {
    TOPIC_PROMPTS,
    resolveProfile,
    getHistory,
    sendMessage,
    setVoiceEnabled(on) { voiceEnabled = Boolean(on); },
    isVoiceEnabled: () => voiceEnabled,
    setOllamaUrl(url) {
      ollamaUrl = String(url || '').trim();
      try { localStorage.setItem(OLLAMA_KEY, ollamaUrl); } catch {}
    },
    getOllamaUrl: () => ollamaUrl,
  };
}
