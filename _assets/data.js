// Shared sample data for all variations
window.CHAT_DATA = {
  servers: [
    { id: 'aurora',   label: 'aurora.p2p',     region: 'EU · Frankfurt', peers: 1284, latency: 24 },
    { id: 'meridian', label: 'meridian.relay', region: 'US · Oregon',    peers: 892,  latency: 88 },
    { id: 'koi',      label: 'koi.network',    region: 'JP · Tokyo',     peers: 437,  latency: 142 },
    { id: 'kestrel',  label: 'kestrel.mesh',   region: 'AU · Sydney',    peers: 211,  latency: 196 },
    { id: 'local',    label: 'local-mesh',     region: 'LAN only',       peers: 3,    latency: 2 },
  ],
  rooms: [
    { id: '7HQ-3KX-9MR', name: 'general',     desc: 'unfiltered talk, no pings',       members: 142, last: { who: 'jules',   text: 'did anyone get the bridge working', t: '2m'  }, unread: 3,  locked: false },
    { id: 'X4M-2WL-PQ8', name: 'dev/wasm',    desc: 'wasm experiments + threads',      members: 38,  last: { who: 'kp',      text: 'stack overflow on recursion >2000', t: '14m' }, unread: 0,  locked: false },
    { id: 'A1B-2C3-D4E', name: 'late-night',  desc: 'insomniacs only',                 members: 76,  last: { who: 'fox',     text: 'the moon looks weird tonight',      t: '38m' }, unread: 12, locked: false },
    { id: 'M0M-Z3R-Q1W', name: 'screenshots', desc: 'desktop p0rn, no commentary',     members: 211, last: { who: 'anon-22', text: '[image · 1.2MB]',                   t: '1h'  }, unread: 0,  locked: false },
    { id: 'B7L-9YE-4QN', name: 'recipes',     desc: 'food + foraging',                 members: 19,  last: { who: 'mira',    text: 'garlic confit, 90°C, 3h',           t: '3h'  }, unread: 1,  locked: false },
    { id: 'N8F-T5R-1ZK', name: 'whistlebox',  desc: 'verified leaks only · invite',    members: 8,   last: { who: '—',       text: 'encrypted message',                  t: '6h'  }, unread: 0,  locked: true  },
    { id: 'C2P-K8E-VQ1', name: 'gardenparty', desc: 'plants, pots, propagation',       members: 54,  last: { who: 'iris',    text: 'monstera finally fenestrated 🌿',   t: '12h' }, unread: 0,  locked: false },
  ],
  messages: [
    { id: 1, who: 'jules', text: 'did anyone get the bridge working',                       t: '02:14', self: false },
    { id: 2, who: 'fox',   text: 'yeah the v2 release dropped last night, auto-discovers',  t: '02:14', self: false },
    { id: 3, who: 'jules', text: 'oh nice. did the cli args change?',                       t: '02:15', self: false },
    { id: 4, who: 'you',   text: 'they did. --peer became --bootstrap and -p is now ping',  t: '02:15', self: true  },
    { id: 5, who: 'kp',    text: 'lol who let -p mean ping',                                t: '02:16', self: false },
    { id: 6, who: 'fox',   text: 'i think because pong was already taken',                  t: '02:16', self: false },
    { id: 7, who: 'jules', text: 'thanks. trying it now',                                   t: '02:18', self: false },
    { id: 8, who: 'mira',  text: 'btw the docs are still mostly wrong, fyi',                t: '02:21', self: false },
    { id: 9, who: 'you',   text: 'opened a PR. someone with merge rights look?',            t: '02:22', self: true  },
  ],
  members: [
    { name: 'jules',   status: 'online', role: 'op'  },
    { name: 'fox',     status: 'online', role: null  },
    { name: 'kp',      status: 'online', role: null  },
    { name: 'you',     status: 'online', role: null  },
    { name: 'mira',    status: 'idle',   role: 'op'  },
    { name: 'anon-44', status: 'online', role: null  },
    { name: 'anon-22', status: 'idle',   role: null  },
    { name: 'lin',     status: 'away',   role: null  },
    { name: 'pavel',   status: 'idle',   role: null  },
    { name: 'iris',    status: 'online', role: null  },
  ],
};

// Generate a fake room id
window.genRoomId = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({length: n}, () => chars[Math.floor(Math.random()*chars.length)]).join('');
  return `${pick(3)}-${pick(3)}-${pick(3)}`;
};
