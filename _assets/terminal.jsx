// Terminal / IRC throwback variation
// Dense monospace, ASCII chrome, status bar with peer count
const { useState: tmUseState } = React;

const tmStyles = {
  // Tokens (light/dark applied via theme prop)
  fonts: {
    mono: '"JetBrains Mono", "Fira Code", "SF Mono", ui-monospace, monospace',
  },
};

const TM_THEMES = {
  dark: {
    bg: '#0d0f12',
    panel: '#13161a',
    panel2: '#1a1e23',
    border: '#262b32',
    fg: '#d8d6cf',
    dim: '#6b7280',
    dim2: '#454c55',
    accent: 'var(--tm-accent, #8ec07c)',
    accent2: 'var(--tm-accent-2, #b8bb26)',
    danger: '#fb4934',
    selBg: '#1d2026',
    youBg: '#1c2419',
  },
  light: {
    bg: '#f1ede4',
    panel: '#ebe6d9',
    panel2: '#e0dac8',
    border: '#c7c0ad',
    fg: '#1a1815',
    dim: '#6b6354',
    dim2: '#998f7a',
    accent: 'var(--tm-accent, #427b58)',
    accent2: 'var(--tm-accent-2, #79740e)',
    danger: '#9d0006',
    selBg: '#e0dac8',
    youBg: '#dde4cf',
  },
};

function TmShell({ theme, children, onToggleTheme, onNavHome, label, accentVar }) {
  const t = TM_THEMES[theme];
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: t.bg, color: t.fg,
      fontFamily: tmStyles.fonts.mono,
      fontSize: 13, lineHeight: 1.5,
      display: 'flex', flexDirection: 'column',
      ['--tm-accent']: accentVar?.accent,
      ['--tm-accent-2']: accentVar?.accent2,
    }}>
      {/* Top window bar */}
      <div style={{
        height: 28, flex: '0 0 28px',
        display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px',
        background: t.panel, borderBottom: `1px solid ${t.border}`,
        fontSize: 11, color: t.dim,
      }}>
        <span style={{ color: t.accent }}>●</span>
        <span style={{ color: t.fg, letterSpacing: 0.3 }}>anonymouse</span>
        <span style={{ color: t.dim2 }}>~/{label}</span>
        <div style={{ flex: 1 }}></div>
        <button onClick={onToggleTheme} style={tmBtn(t)}>{theme === 'dark' ? '☀ light' : '☾ dark'}</button>
      </div>
      {/* Body */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
      {/* Bottom status bar */}
      <TmStatusBar t={t} onNavHome={onNavHome} />
    </div>
  );
}
const tmBtn = (t) => ({
  background: 'transparent', color: t.dim, border: `1px solid ${t.border}`,
  padding: '2px 8px', borderRadius: 0, fontFamily: 'inherit', fontSize: 11,
  cursor: 'pointer', letterSpacing: 0.3,
});

function TmStatusBar({ t, onNavHome, extra }) {
  return (
    <div style={{
      height: 22, flex: '0 0 22px',
      display: 'flex', alignItems: 'center', gap: 0,
      background: t.accent, color: t.bg,
      fontSize: 11, letterSpacing: 0.4, fontWeight: 600,
    }}>
      <span style={{ padding: '0 10px', background: t.accent2, color: t.bg }}>● P2P</span>
      <span style={{ padding: '0 10px' }}>aurora.p2p · 1284 peers · 24ms</span>
      <span style={{ padding: '0 10px', opacity: 0.7 }}>· enc:x25519 · sig:ed25519</span>
      <div style={{ flex: 1 }}></div>
      {extra}
      {onNavHome && <button onClick={onNavHome} style={{
        background: 'transparent', color: t.bg, border: 'none',
        padding: '0 10px', height: '100%', fontFamily: 'inherit',
        fontSize: 11, cursor: 'pointer', fontWeight: 600,
      }}>[ESC] home</button>}
    </div>
  );
}

// ASCII box divider
const TmRule = ({ t, label, fill = '─' }) => (
  <div style={{ color: t.dim2, padding: '6px 16px', fontSize: 12, userSelect: 'none' }}>
    {label
      ? <>──[ <span style={{ color: t.accent }}>{label}</span> ]{fill.repeat(80)}</>
      : fill.repeat(120)}
  </div>
);

// ───────── LOGIN ─────────
function TmLogin({ theme, accent, onJoin, onCreate, onToggleTheme }) {
  const t = TM_THEMES[theme];
  const [mode, setMode] = tmUseState('join'); // join | create
  const [roomId, setRoomId] = tmUseState('7HQ-3KX-9MR');
  const [nick, setNick] = tmUseState('');
  const [pass, setPass] = tmUseState('');
  const [name, setName] = tmUseState('');
  const [desc, setDesc] = tmUseState('');
  const [server, setServer] = tmUseState('aurora');

  return (
    <TmShell theme={theme} onToggleTheme={onToggleTheme} label="login" accentVar={accent}>
      <div style={{ padding: '28px 48px 16px', flex: 1, overflow: 'auto' }}>
        {/* Banner */}
        <pre style={{ color: t.accent, margin: 0, fontSize: 12, lineHeight: 1.15 }}>
{` █████╗ ███╗   ██╗ ██████╗ ███╗   ██╗
██╔══██╗████╗  ██║██╔═══██╗████╗  ██║
███████║██╔██╗ ██║██║   ██║██╔██╗ ██║   anonymouse
██╔══██║██║╚██╗██║██║   ██║██║╚██╗██║   peer-to-peer chat · no signup
██║  ██║██║ ╚████║╚██████╔╝██║ ╚████║   ${'\u00a0'.repeat(2)}v0.4.1 · build a3f2c1
╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝ ╚═╝  ╚═══╝`}
        </pre>

        {/* Mode tabs */}
        <div style={{ marginTop: 28, display: 'flex', gap: 0, borderBottom: `1px solid ${t.border}` }}>
          {['join', 'create'].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: '8px 18px', background: mode === m ? t.panel2 : 'transparent',
              color: mode === m ? t.accent : t.dim,
              border: 'none', borderTop: mode === m ? `2px solid ${t.accent}` : '2px solid transparent',
              fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', letterSpacing: 0.5,
            }}>
              [{m === 'join' ? 'j' : 'c'}] {m === 'join' ? 'join room' : 'create new'}
            </button>
          ))}
          <div style={{ flex: 1 }}></div>
        </div>

        {/* Form */}
        <div style={{ marginTop: 22, maxWidth: 640, display: 'grid', gap: 14 }}>
          {mode === 'join' && (
            <TmField t={t} label="room id" hint="alphanumeric, share with peers">
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={tmInput(t)} placeholder="XXX-XXX-XXX" />
                <button onClick={() => setRoomId(window.genRoomId())} style={tmBtn2(t)}>regen</button>
              </div>
            </TmField>
          )}
          {mode === 'create' && (
            <>
              <TmField t={t} label="room id" hint="auto-generated · editable">
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={tmInput(t)} placeholder="XXX-XXX-XXX" />
                  <button onClick={() => setRoomId(window.genRoomId())} style={tmBtn2(t)}>regen</button>
                </div>
              </TmField>
              <TmField t={t} label="name" hint="optional · what peers see">
                <input value={name} onChange={e => setName(e.target.value)} style={tmInput(t)} placeholder="late-night" />
              </TmField>
              <TmField t={t} label="description" hint="optional · one line">
                <input value={desc} onChange={e => setDesc(e.target.value)} style={tmInput(t)} placeholder="insomniacs only" />
              </TmField>
            </>
          )}
          <TmField t={t} label="password" hint="optional · zero-knowledge">
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} style={tmInput(t)} placeholder="••••••••" />
          </TmField>
          <TmField t={t} label="nickname" hint="ephemeral · changes per session">
            <input value={nick} onChange={e => setNick(e.target.value)} style={tmInput(t)} placeholder="anon-" />
          </TmField>
          <TmField t={t} label="server" hint="closer = lower latency">
            <div style={{ display: 'grid', gap: 4 }}>
              {window.CHAT_DATA.servers.map(s => (
                <label key={s.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '6px 10px',
                  background: server === s.id ? t.selBg : 'transparent',
                  border: `1px solid ${server === s.id ? t.accent : t.border}`,
                  cursor: 'pointer',
                }}>
                  <input type="radio" checked={server === s.id} onChange={() => setServer(s.id)} style={{ accentColor: t.accent.startsWith('var') ? undefined : t.accent }} />
                  <span style={{ color: server === s.id ? t.accent : t.fg, width: 130 }}>{s.label}</span>
                  <span style={{ color: t.dim, width: 150 }}>{s.region}</span>
                  <span style={{ color: t.dim2 }}>{s.peers.toLocaleString()} peers</span>
                  <div style={{ flex: 1 }}></div>
                  <span style={{ color: s.latency < 50 ? t.accent : s.latency < 120 ? t.accent2 : t.dim }}>{s.latency}ms</span>
                </label>
              ))}
            </div>
          </TmField>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button onClick={mode === 'join' ? onJoin : onCreate} style={{
              ...tmBtn2(t),
              background: t.accent, color: t.bg, borderColor: t.accent,
              padding: '8px 20px', fontWeight: 600, letterSpacing: 0.5,
            }}>
              {mode === 'join' ? '↵ join room' : '↵ create room'}
            </button>
            <div style={{ color: t.dim, alignSelf: 'center', fontSize: 11 }}>
              ↵ enter · ⌃C cancel
            </div>
          </div>
        </div>
      </div>
    </TmShell>
  );
}

const tmInput = (t) => ({
  background: t.panel, color: t.fg, border: `1px solid ${t.border}`,
  padding: '6px 10px', borderRadius: 0, fontFamily: 'inherit', fontSize: 13,
  flex: 1, outline: 'none',
});
const tmBtn2 = (t) => ({
  background: t.panel2, color: t.fg, border: `1px solid ${t.border}`,
  padding: '6px 14px', borderRadius: 0, fontFamily: 'inherit', fontSize: 12,
  cursor: 'pointer',
});

function TmField({ t, label, hint, children }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4 }}>
        <span style={{ color: t.accent, fontSize: 12 }}>$</span>
        <span style={{ color: t.fg, fontSize: 12, letterSpacing: 0.3 }}>{label}</span>
        <span style={{ color: t.dim, fontSize: 11 }}>// {hint}</span>
      </div>
      {children}
    </div>
  );
}

// ───────── MAIN (room list) ─────────
function TmMain({ theme, accent, onOpenRoom, onCreate, onLogout, onToggleTheme }) {
  const t = TM_THEMES[theme];
  const rooms = window.CHAT_DATA.rooms;
  const [filter, setFilter] = tmUseState('');
  return (
    <TmShell theme={theme} onToggleTheme={onToggleTheme} onNavHome={onLogout} label="rooms" accentVar={accent}>
      <div style={{ padding: '20px 24px 0', display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <span style={{ color: t.accent, fontSize: 14, fontWeight: 600 }}>$ ls --rooms</span>
        <span style={{ color: t.dim, fontSize: 12 }}>{rooms.length} joined · 7 total · ◌ syncing</span>
        <div style={{ flex: 1 }}></div>
        <button onClick={onCreate} style={tmBtn2(t)}>+ new room</button>
      </div>
      <div style={{ padding: '10px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: `1px solid ${t.border}`, padding: '4px 10px', background: t.panel }}>
          <span style={{ color: t.dim }}>/</span>
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="filter rooms…" style={{
            ...tmInput(t), border: 'none', padding: 0, background: 'transparent',
          }} />
          <span style={{ color: t.dim2, fontSize: 11 }}>⌘K</span>
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '14px 0 4px' }}>
        {/* Header row */}
        <div style={{
          display: 'grid', gridTemplateColumns: '160px 1.8fr 80px 2fr 60px',
          gap: 16, padding: '4px 24px', color: t.dim2, fontSize: 11,
          borderBottom: `1px dashed ${t.border}`, letterSpacing: 0.5, textTransform: 'uppercase',
        }}>
          <span>id</span><span>name · desc</span><span style={{ textAlign: 'right' }}>peers</span><span>last</span><span style={{ textAlign: 'right' }}>·</span>
        </div>
        {rooms.filter(r => !filter || r.name.includes(filter) || r.id.includes(filter.toUpperCase())).map(r => (
          <div key={r.id} onClick={() => onOpenRoom(r)} style={{
            display: 'grid', gridTemplateColumns: '160px 1.8fr 80px 2fr 60px',
            gap: 16, padding: '8px 24px', alignItems: 'center', cursor: 'pointer',
            borderBottom: `1px solid ${t.border}`, transition: 'background .08s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = t.panel}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <span style={{ color: t.accent, fontSize: 12 }}>
              {r.locked ? '🔒 ' : ''}{r.id}
            </span>
            <span>
              <span style={{ color: t.fg, fontWeight: 600 }}>#{r.name}</span>
              <span style={{ color: t.dim, marginLeft: 10, fontSize: 12 }}>{r.desc}</span>
            </span>
            <span style={{ textAlign: 'right', color: t.fg }}>{r.members}</span>
            <span style={{ color: t.dim, fontSize: 12, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              <span style={{ color: t.accent2 }}>{r.last.who}</span>: {r.last.text}
              <span style={{ color: t.dim2, marginLeft: 8 }}>· {r.last.t}</span>
            </span>
            <span style={{ textAlign: 'right' }}>
              {r.unread > 0 && <span style={{
                background: t.accent, color: t.bg, padding: '1px 6px', fontSize: 11, fontWeight: 700,
              }}>{r.unread}</span>}
            </span>
          </div>
        ))}
        <div style={{ padding: '20px 24px', color: t.dim2, fontSize: 12 }}>
          ──── end of list ────
        </div>
      </div>
    </TmShell>
  );
}

// ───────── CREATE ─────────
function TmCreate({ theme, accent, onBack, onConfirm, onToggleTheme }) {
  const t = TM_THEMES[theme];
  const [roomId, setRoomId] = tmUseState(window.genRoomId());
  const [name, setName] = tmUseState('late-night');
  const [desc, setDesc] = tmUseState('insomniacs only · no pings after midnight');
  const [pass, setPass] = tmUseState('');
  const [server, setServer] = tmUseState('aurora');
  const [visibility, setVisibility] = tmUseState('unlisted');

  return (
    <TmShell theme={theme} onToggleTheme={onToggleTheme} onNavHome={onBack} label="rooms/new" accentVar={accent}>
      <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <span style={{ color: t.accent, fontSize: 14, fontWeight: 600 }}>$ mkroom</span>
        <span style={{ color: t.dim, fontSize: 12 }}>new peer-to-peer room · you'll be the first op</span>
        <div style={{ flex: 1 }}></div>
        <button onClick={onBack} style={tmBtn2(t)}>← cancel</button>
      </div>
      <div style={{ padding: '0 24px 24px', flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 680, display: 'grid', gap: 14 }}>
          <TmField t={t} label="room id" hint="auto-generated · keep or edit">
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={tmInput(t)} />
              <button onClick={() => setRoomId(window.genRoomId())} style={tmBtn2(t)}>regen</button>
            </div>
          </TmField>
          <TmField t={t} label="name" hint="optional · what peers see">
            <input value={name} onChange={e => setName(e.target.value)} style={tmInput(t)} />
          </TmField>
          <TmField t={t} label="description" hint="optional · one line">
            <input value={desc} onChange={e => setDesc(e.target.value)} style={tmInput(t)} />
          </TmField>
          <TmField t={t} label="password" hint="optional · derives shared key">
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} style={tmInput(t)} placeholder="—" />
          </TmField>
          <TmField t={t} label="visibility" hint="who can find this room">
            <div style={{ display: 'flex', gap: 0 }}>
              {[
                ['unlisted', 'unlisted', 'only via id'],
                ['public',   'public',   'in discovery'],
                ['invite',   'invite',   'sealed envelopes'],
              ].map(([v, l, h]) => (
                <button key={v} onClick={() => setVisibility(v)} style={{
                  ...tmBtn2(t),
                  background: visibility === v ? t.accent : t.panel,
                  color: visibility === v ? t.bg : t.fg,
                  borderColor: visibility === v ? t.accent : t.border,
                  borderLeft: v === 'unlisted' ? `1px solid ${t.border}` : 'none',
                  flex: 1, padding: '10px 12px', textAlign: 'left',
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}>
                  <span style={{ fontWeight: 600 }}>{l}</span>
                  <span style={{ fontSize: 11, opacity: 0.7 }}>{h}</span>
                </button>
              ))}
            </div>
          </TmField>
          <TmField t={t} label="server" hint="where peers will gossip">
            <select value={server} onChange={e => setServer(e.target.value)} style={{
              ...tmInput(t), padding: '6px 10px',
            }}>
              {window.CHAT_DATA.servers.map(s => (
                <option key={s.id} value={s.id}>{s.label} · {s.region} · {s.peers} peers</option>
              ))}
            </select>
          </TmField>

          {/* Preview */}
          <div style={{ marginTop: 12, padding: 14, border: `1px dashed ${t.border}`, background: t.panel }}>
            <div style={{ color: t.dim2, fontSize: 11, marginBottom: 8, letterSpacing: 0.5 }}>// PREVIEW</div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
              <span style={{ color: t.accent }}>{roomId}</span>
              <span style={{ color: t.fg, fontWeight: 600 }}>#{name}</span>
              <span style={{ color: t.dim, fontSize: 12 }}>{desc}</span>
            </div>
            <div style={{ color: t.dim2, fontSize: 11, marginTop: 6 }}>
              {pass ? '🔒 password-protected' : 'open join'} · {visibility} · via {window.CHAT_DATA.servers.find(s => s.id === server)?.label}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button onClick={onConfirm} style={{
              ...tmBtn2(t), background: t.accent, color: t.bg, borderColor: t.accent,
              padding: '8px 22px', fontWeight: 600, letterSpacing: 0.5,
            }}>↵ create & enter</button>
            <button onClick={onBack} style={{ ...tmBtn2(t), padding: '8px 16px' }}>cancel</button>
          </div>
        </div>
      </div>
    </TmShell>
  );
}

// ───────── ROOM (chat) ─────────
function TmRoom({ theme, accent, room, onBack, onToggleTheme }) {
  const t = TM_THEMES[theme];
  const r = room || window.CHAT_DATA.rooms[0];
  const [draft, setDraft] = tmUseState('');
  const msgs = window.CHAT_DATA.messages;
  return (
    <TmShell theme={theme} onToggleTheme={onToggleTheme} onNavHome={onBack} label={`#${r.name}`} accentVar={accent}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '200px 1fr 180px', minHeight: 0 }}>
        {/* Left: room list compact */}
        <div style={{ borderRight: `1px solid ${t.border}`, background: t.panel, overflow: 'auto' }}>
          <div style={{ padding: '12px 14px 8px', color: t.dim2, fontSize: 11, letterSpacing: 0.5 }}>// ROOMS</div>
          {window.CHAT_DATA.rooms.map(rr => (
            <div key={rr.id} onClick={() => rr.id !== r.id && onBack(rr)} style={{
              padding: '5px 14px', display: 'flex', alignItems: 'center', gap: 8,
              cursor: 'pointer', fontSize: 12,
              background: rr.id === r.id ? t.panel2 : 'transparent',
              borderLeft: rr.id === r.id ? `2px solid ${t.accent}` : '2px solid transparent',
            }}>
              <span style={{ color: rr.id === r.id ? t.accent : t.fg }}>#{rr.name}</span>
              <div style={{ flex: 1 }}></div>
              {rr.unread > 0 && <span style={{ color: t.accent2, fontSize: 11 }}>{rr.unread}</span>}
            </div>
          ))}
        </div>
        {/* Center: chat */}
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Room header */}
          <div style={{
            padding: '10px 18px', borderBottom: `1px solid ${t.border}`,
            display: 'flex', alignItems: 'baseline', gap: 12, background: t.panel,
          }}>
            <span style={{ color: t.fg, fontWeight: 600 }}>#{r.name}</span>
            <span style={{ color: t.dim, fontSize: 12 }}>{r.desc}</span>
            <div style={{ flex: 1 }}></div>
            <span style={{ color: t.dim2, fontSize: 11 }}>{r.id}</span>
            <span style={{ color: t.dim, fontSize: 11 }}>· {r.members} peers</span>
          </div>
          {/* Messages */}
          <div style={{ flex: 1, overflow: 'auto', padding: '10px 18px' }}>
            <div style={{ color: t.dim2, fontSize: 11, padding: '4px 0 12px' }}>
              ── connected to {r.id} via aurora.p2p · key derived ──
            </div>
            <div style={{ color: t.dim2, fontSize: 11, padding: '4px 0' }}>── today ──</div>
            {msgs.map(m => (
              <div key={m.id} style={{
                display: 'grid', gridTemplateColumns: '48px 90px 1fr', gap: 8, padding: '2px 0',
                background: m.self ? t.youBg : 'transparent', margin: m.self ? '0 -8px' : 0, paddingLeft: m.self ? 8 : 0,
              }}>
                <span style={{ color: t.dim2, fontSize: 11, textAlign: 'right' }}>{m.t}</span>
                <span style={{ color: m.self ? t.accent : t.accent2, fontSize: 12, fontWeight: 600 }}>
                  &lt;{m.who}&gt;
                </span>
                <span style={{ color: t.fg, fontSize: 13 }}>{m.text}</span>
              </div>
            ))}
            <div style={{ color: t.dim2, fontSize: 11, padding: '8px 0' }}>
              <span style={{ color: t.accent2 }}>fox</span> is typing…
            </div>
          </div>
          {/* Composer */}
          <div style={{
            borderTop: `1px solid ${t.border}`, padding: '8px 18px',
            display: 'flex', alignItems: 'center', gap: 10, background: t.panel,
          }}>
            <span style={{ color: t.accent, fontSize: 13 }}>&gt;</span>
            <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="type a message · / for commands" style={{
              ...tmInput(t), border: 'none', background: 'transparent', padding: 0,
            }} />
            <span style={{ color: t.dim2, fontSize: 11 }}>↵ send</span>
          </div>
        </div>
        {/* Right: members */}
        <div style={{ borderLeft: `1px solid ${t.border}`, background: t.panel, overflow: 'auto' }}>
          <div style={{ padding: '12px 14px 8px', color: t.dim2, fontSize: 11, letterSpacing: 0.5 }}>
            // PEERS [{window.CHAT_DATA.members.length}]
          </div>
          {window.CHAT_DATA.members.map(m => (
            <div key={m.name} style={{ padding: '4px 14px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <span style={{
                color: m.status === 'online' ? t.accent : m.status === 'idle' ? t.accent2 : t.dim2,
              }}>●</span>
              <span style={{ color: m.name === 'you' ? t.accent : t.fg }}>{m.name}</span>
              {m.role && <span style={{ color: t.dim2, fontSize: 10 }}>[{m.role}]</span>}
            </div>
          ))}
        </div>
      </div>
    </TmShell>
  );
}

// ───────── ENTRY ─────────
function TerminalProto({ initialScreen = 'login', mobile = false, theme: initTheme = 'dark', accent }) {
  const [screen, setScreen] = tmUseState(initialScreen);
  const [theme, setTheme] = tmUseState(initTheme);
  const [activeRoom, setActiveRoom] = tmUseState(window.CHAT_DATA.rooms[0]);
  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const props = { theme, accent, onToggleTheme: toggle };

  if (mobile) return <TerminalMobile {...props} />;

  if (screen === 'login')  return <TmLogin {...props} onJoin={() => setScreen('main')} onCreate={() => setScreen('main')} />;
  if (screen === 'create') return <TmCreate {...props} onBack={() => setScreen('main')} onConfirm={() => setScreen('main')} />;
  if (screen === 'main')   return <TmMain {...props} onOpenRoom={(r) => { setActiveRoom(r); setScreen('room'); }} onCreate={() => setScreen('create')} onLogout={() => setScreen('login')} />;
  if (screen === 'room')   return <TmRoom {...props} room={activeRoom} onBack={(r) => { if (r) { setActiveRoom(r); } else { setScreen('main'); } }} />;
  return null;
}

// Mobile compact view: room list
function TerminalMobile({ theme, accent, onToggleTheme }) {
  const [screen, setScreen] = tmUseState('main');
  const [activeRoom, setActiveRoom] = tmUseState(window.CHAT_DATA.rooms[0]);
  const t = TM_THEMES[theme];

  if (screen === 'room') {
    const r = activeRoom;
    return (
      <div style={{ position: 'absolute', inset: 0, background: t.bg, color: t.fg, fontFamily: tmStyles.fonts.mono, fontSize: 13, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '10px 14px', background: t.panel, borderBottom: `1px solid ${t.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => setScreen('main')} style={{ ...tmBtn(t), padding: '4px 8px' }}>←</button>
          <span style={{ color: t.fg, fontWeight: 600 }}>#{r.name}</span>
          <span style={{ color: t.dim, fontSize: 11 }}>· {r.members}</span>
          <div style={{ flex: 1 }}></div>
          <button onClick={onToggleTheme} style={tmBtn(t)}>{theme === 'dark' ? '☀' : '☾'}</button>
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: '10px 14px' }}>
          {window.CHAT_DATA.messages.map(m => (
            <div key={m.id} style={{ padding: '3px 0' }}>
              <span style={{ color: t.dim2, fontSize: 10 }}>{m.t}</span>{' '}
              <span style={{ color: m.self ? t.accent : t.accent2, fontWeight: 600 }}>&lt;{m.who}&gt;</span>{' '}
              <span>{m.text}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: '8px 14px', borderTop: `1px solid ${t.border}`, background: t.panel, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ color: t.accent }}>&gt;</span>
          <input placeholder="message…" style={{ ...tmInput(t), border: 'none', background: 'transparent', padding: 0 }} />
        </div>
        <TmStatusBar t={t} />
      </div>
    );
  }
  return (
    <div style={{ position: 'absolute', inset: 0, background: t.bg, color: t.fg, fontFamily: tmStyles.fonts.mono, fontSize: 13, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '12px 14px', background: t.panel, borderBottom: `1px solid ${t.border}`, display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ color: t.accent, fontWeight: 700 }}>anonymouse</span>
        <span style={{ color: t.dim, fontSize: 11 }}>rooms</span>
        <div style={{ flex: 1 }}></div>
        <button onClick={onToggleTheme} style={tmBtn(t)}>{theme === 'dark' ? '☀' : '☾'}</button>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {window.CHAT_DATA.rooms.map(r => (
          <div key={r.id} onClick={() => { setActiveRoom(r); setScreen('room'); }} style={{
            padding: '12px 14px', borderBottom: `1px solid ${t.border}`, cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ color: t.fg, fontWeight: 600 }}>#{r.name}</span>
              <span style={{ color: t.dim2, fontSize: 11 }}>{r.id}</span>
              <div style={{ flex: 1 }}></div>
              <span style={{ color: t.dim2, fontSize: 11 }}>{r.last.t}</span>
              {r.unread > 0 && <span style={{ background: t.accent, color: t.bg, padding: '0 6px', fontSize: 11, fontWeight: 700 }}>{r.unread}</span>}
            </div>
            <div style={{ color: t.dim, fontSize: 11, marginTop: 2 }}>{r.desc} · {r.members} peers</div>
            <div style={{ color: t.dim, fontSize: 12, marginTop: 4, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              <span style={{ color: t.accent2 }}>{r.last.who}</span>: {r.last.text}
            </div>
          </div>
        ))}
      </div>
      <TmStatusBar t={t} />
    </div>
  );
}

window.TerminalProto = TerminalProto;
