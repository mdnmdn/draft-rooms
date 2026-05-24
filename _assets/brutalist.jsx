// Brutalist variation
// Heavy 2px black borders, no rounded corners, no shadows
// Monochrome + one stark accent
const { useState: brUseState } = React;

const BR_THEMES = {
  light: {
    bg: '#ffffff',
    panel: '#ffffff',
    panel2: '#f4f3ef',
    border: '#0a0a0a',
    fg: '#0a0a0a',
    dim: '#5a5a55',
    dim2: '#8a8a82',
    accent: 'var(--br-accent, #ff5722)',
    accentInk: 'var(--br-accent-ink, #ffffff)',
    chip: '#f4f3ef',
    stripeBg: '#fff8e1',
  },
  dark: {
    bg: '#0a0a0a',
    panel: '#0a0a0a',
    panel2: '#1a1a1a',
    border: '#fafaf7',
    fg: '#fafaf7',
    dim: '#9a9a92',
    dim2: '#6a6a62',
    accent: 'var(--br-accent, #ffeb3b)',
    accentInk: 'var(--br-accent-ink, #0a0a0a)',
    chip: '#1a1a1a',
    stripeBg: '#1a1a1a',
  },
};

const BR_FONT = '"Helvetica Neue", Helvetica, "Arial", sans-serif';
const BR_MONO = '"JetBrains Mono", "Courier New", ui-monospace, monospace';

function BrShell({ theme, accent, children }) {
  const t = BR_THEMES[theme];
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: t.bg, color: t.fg,
      fontFamily: BR_FONT, fontSize: 14, lineHeight: 1.4,
      ['--br-accent']: accent?.accent,
      ['--br-accent-ink']: accent?.accentInk,
    }}>
      {children}
    </div>
  );
}

// Heavy border helper
const brBorder = (t, w = 2) => `${w}px solid ${t.border}`;

// ───────── LOGIN ─────────
function BrLogin({ theme, accent, onJoin, onCreate, onToggleTheme }) {
  const t = BR_THEMES[theme];
  const [mode, setMode] = brUseState('join');
  const [roomId, setRoomId] = brUseState('7HQ-3KX-9MR');
  const [name, setName] = brUseState('');
  const [desc, setDesc] = brUseState('');
  const [pass, setPass] = brUseState('');
  const [nick, setNick] = brUseState('');
  const [server, setServer] = brUseState('aurora');

  return (
    <BrShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <div style={{
          borderBottom: brBorder(t), padding: '14px 22px',
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <div style={{
            background: t.fg, color: t.bg,
            padding: '4px 10px', fontWeight: 900, letterSpacing: -0.5, fontSize: 18,
            fontFamily: BR_MONO,
          }}>ANONYMOUSE</div>
          <span style={{ fontSize: 12, fontFamily: BR_MONO, textTransform: 'uppercase', letterSpacing: 1 }}>
            v0.4.1 · peer-to-peer chat
          </span>
          <div style={{ flex: 1 }}></div>
          <button onClick={onToggleTheme} style={brBtn(t, 'ghost')}>
            {theme === 'dark' ? '☀ LIGHT' : '☾ DARK'}
          </button>
        </div>

        {/* Body: 2-col */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.2fr 1fr', minHeight: 0 }}>
          {/* Left: big claim */}
          <div style={{
            borderRight: brBorder(t), padding: '40px 36px',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            background: t.panel2,
          }}>
            <div>
              <div style={{
                fontFamily: BR_MONO, fontSize: 12, letterSpacing: 2,
                textTransform: 'uppercase', marginBottom: 12,
                color: t.fg,
              }}>
                ↓ Read this first
              </div>
              <h1 style={{
                margin: 0, fontSize: 64, lineHeight: 0.92, fontWeight: 900,
                letterSpacing: -2.5, textTransform: 'uppercase', textWrap: 'balance',
              }}>
                No<br />accounts.<br />
                <span style={{
                  background: t.accent, color: t.accentInk,
                  padding: '0 8px', display: 'inline-block', marginTop: 6,
                }}>No&nbsp;server.</span><br />
                No trace.
              </h1>
              <p style={{
                fontSize: 16, marginTop: 22, maxWidth: 380, lineHeight: 1.45,
                color: t.fg, fontWeight: 400,
              }}>
                Rooms live on peers. The mesh forgets when you close the tab.
                Share an ID, set a password, talk.
              </p>
            </div>
            {/* Spec sheet */}
            <table style={{
              fontFamily: BR_MONO, fontSize: 11, lineHeight: 1.7, marginTop: 32,
              borderCollapse: 'collapse', color: t.fg,
            }}>
              <tbody>
                {[
                  ['CIPHER',    'XCHACHA20-POLY1305'],
                  ['HANDSHAKE', 'NOISE_XX_25519'],
                  ['TRANSPORT', 'QUIC / WEBRTC'],
                  ['IDENTITY',  'PER-SESSION KEYPAIR'],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ paddingRight: 24, color: t.dim, textTransform: 'uppercase', letterSpacing: 1 }}>{k}</td>
                    <td style={{ fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right: form */}
          <div style={{ overflow: 'auto', padding: '28px 32px' }}>
            {/* Mode tabs (heavy) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: brBorder(t) }}>
              {['join', 'create'].map((m, i) => (
                <button key={m} onClick={() => setMode(m)} style={{
                  background: mode === m ? t.fg : 'transparent',
                  color: mode === m ? t.bg : t.fg,
                  border: 'none',
                  borderLeft: i === 0 ? 'none' : brBorder(t),
                  padding: '12px 16px', cursor: 'pointer',
                  fontFamily: BR_MONO, fontSize: 13, fontWeight: 700,
                  letterSpacing: 1, textTransform: 'uppercase',
                }}>
                  {m === 'join' ? '→ Join' : '+ Create'}
                </button>
              ))}
            </div>

            <div style={{ marginTop: 22, display: 'grid', gap: 14 }}>
              <BrField t={t} label="Room ID" required>
                <div style={{ display: 'flex' }}>
                  <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={brInput(t, true)} placeholder="XXX-XXX-XXX" />
                  <button onClick={() => setRoomId(window.genRoomId())} style={{
                    ...brBtn(t, 'ghost'), borderLeft: 'none', whiteSpace: 'nowrap',
                  }}>↻ NEW</button>
                </div>
              </BrField>

              {mode === 'create' && (
                <>
                  <BrField t={t} label="Name" optional>
                    <input value={name} onChange={e => setName(e.target.value)} style={brInput(t)} placeholder="late-night" />
                  </BrField>
                  <BrField t={t} label="Description" optional>
                    <input value={desc} onChange={e => setDesc(e.target.value)} style={brInput(t)} placeholder="insomniacs only" />
                  </BrField>
                </>
              )}

              <BrField t={t} label="Password" optional>
                <input type="password" value={pass} onChange={e => setPass(e.target.value)} style={brInput(t)} placeholder="—" />
              </BrField>
              <BrField t={t} label="Nickname" required>
                <input value={nick} onChange={e => setNick(e.target.value)} style={brInput(t)} placeholder="anon-44" />
              </BrField>

              <BrField t={t} label="Server" required>
                <div style={{ border: brBorder(t) }}>
                  {window.CHAT_DATA.servers.map((s, i) => (
                    <label key={s.id} style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '10px 12px', cursor: 'pointer',
                      borderTop: i === 0 ? 'none' : brBorder(t, 1),
                      background: server === s.id ? t.accent : 'transparent',
                      color: server === s.id ? t.accentInk : t.fg,
                    }}>
                      <input type="radio" checked={server === s.id} onChange={() => setServer(s.id)}
                        style={{ accentColor: t.fg }} />
                      <span style={{ fontFamily: BR_MONO, fontWeight: 700, width: 110, fontSize: 13 }}>{s.label}</span>
                      <span style={{ fontSize: 12 }}>{s.region}</span>
                      <div style={{ flex: 1 }}></div>
                      <span style={{ fontFamily: BR_MONO, fontSize: 12 }}>{s.peers.toLocaleString()} peers</span>
                      <span style={{ fontFamily: BR_MONO, fontSize: 12, width: 50, textAlign: 'right' }}>{s.latency}ms</span>
                    </label>
                  ))}
                </div>
              </BrField>

              <div style={{ marginTop: 6, display: 'flex', gap: 0 }}>
                <button onClick={mode === 'join' ? onJoin : onCreate} style={{
                  ...brBtn(t),
                  flex: 1,
                  padding: '16px 24px', fontSize: 15,
                }}>
                  {mode === 'join' ? '→ JOIN ROOM' : '+ CREATE ROOM'}
                </button>
              </div>
            </div>
          </div>
        </div>
        <BrStatusBar t={t} />
      </div>
    </BrShell>
  );
}

const brInput = (t, flex) => ({
  background: t.panel, color: t.fg,
  border: brBorder(t), borderRadius: 0,
  padding: '10px 12px', fontFamily: BR_MONO, fontSize: 13,
  outline: 'none', width: flex ? undefined : '100%', flex: flex ? 1 : undefined,
  boxSizing: 'border-box', minWidth: 0,
});

const brBtn = (t, kind = 'primary') => kind === 'primary' ? ({
  background: t.fg, color: t.bg,
  border: brBorder(t), borderRadius: 0,
  padding: '12px 18px', fontFamily: BR_MONO, fontWeight: 700,
  fontSize: 13, letterSpacing: 1, textTransform: 'uppercase',
  cursor: 'pointer',
}) : ({
  background: t.bg, color: t.fg,
  border: brBorder(t), borderRadius: 0,
  padding: '12px 18px', fontFamily: BR_MONO, fontWeight: 700,
  fontSize: 13, letterSpacing: 1, textTransform: 'uppercase',
  cursor: 'pointer',
});

function BrField({ t, label, optional, required, children }) {
  return (
    <div>
      <div style={{
        display: 'flex', alignItems: 'baseline', gap: 8,
        fontFamily: BR_MONO, fontSize: 11, letterSpacing: 1,
        textTransform: 'uppercase', marginBottom: 5, fontWeight: 700,
      }}>
        <span>{label}</span>
        {required && <span style={{ color: t.accent }}>*</span>}
        {optional && <span style={{ color: t.dim, fontWeight: 400 }}>(optional)</span>}
      </div>
      {children}
    </div>
  );
}

function BrStatusBar({ t }) {
  return (
    <div style={{
      borderTop: brBorder(t),
      display: 'flex', alignItems: 'stretch',
      background: t.bg, color: t.fg,
      fontFamily: BR_MONO, fontSize: 11, fontWeight: 700, letterSpacing: 1,
    }}>
      <span style={{ padding: '6px 12px', background: t.accent, color: t.accentInk }}>● ONLINE</span>
      <span style={{ padding: '6px 12px', borderLeft: brBorder(t, 1) }}>AURORA.P2P / 1284 PEERS / 24MS</span>
      <span style={{ padding: '6px 12px', borderLeft: brBorder(t, 1), color: t.dim }}>ENC X25519</span>
      <div style={{ flex: 1 }}></div>
      <span style={{ padding: '6px 12px', borderLeft: brBorder(t, 1), color: t.dim }}>↑ 12.4 KB/S · ↓ 4.1 KB/S</span>
    </div>
  );
}

// ───────── MAIN ─────────
function BrMain({ theme, accent, onOpenRoom, onCreate, onLogout, onToggleTheme }) {
  const t = BR_THEMES[theme];
  return (
    <BrShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        <BrTopBar t={t} crumb="ROOMS" onLogout={onLogout} onToggleTheme={onToggleTheme} theme={theme} />

        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', padding: 0 }}>
          {/* Big title block */}
          <div style={{
            padding: '30px 30px 24px', borderBottom: brBorder(t),
            display: 'flex', alignItems: 'flex-end', gap: 20,
          }}>
            <h1 style={{
              margin: 0, fontSize: 56, fontWeight: 900, letterSpacing: -2,
              textTransform: 'uppercase', lineHeight: 0.9,
            }}>Rooms.</h1>
            <div style={{ fontFamily: BR_MONO, fontSize: 12, color: t.dim, marginBottom: 6 }}>
              {window.CHAT_DATA.rooms.length} JOINED ·
              {' '}{window.CHAT_DATA.rooms.reduce((a, r) => a + r.members, 0)} PEERS TOTAL
            </div>
            <div style={{ flex: 1 }}></div>
            <button onClick={onCreate} style={brBtn(t)}>+ NEW ROOM</button>
          </div>

          {/* Filter strip */}
          <div style={{
            borderBottom: brBorder(t), padding: '0', display: 'grid',
            gridTemplateColumns: '1fr auto auto auto', alignItems: 'stretch',
          }}>
            <div style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 10, fontFamily: BR_MONO }}>
              <span style={{ fontWeight: 700, letterSpacing: 1, fontSize: 12 }}>/ FILTER</span>
              <input placeholder="type to filter…" style={{
                background: 'transparent', border: 'none', outline: 'none',
                color: t.fg, flex: 1, fontFamily: BR_MONO, fontSize: 13,
              }} />
            </div>
            {['ALL', 'UNREAD', 'PINNED'].map((l, i) => (
              <button key={l} style={{
                background: i === 0 ? t.fg : t.bg, color: i === 0 ? t.bg : t.fg,
                border: 'none', borderLeft: brBorder(t),
                padding: '10px 18px', fontFamily: BR_MONO, fontWeight: 700, fontSize: 12,
                letterSpacing: 1, cursor: 'pointer',
              }}>{l}</button>
            ))}
          </div>

          {/* Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{
                fontFamily: BR_MONO, fontSize: 11, letterSpacing: 1.2,
                textTransform: 'uppercase', textAlign: 'left',
                background: t.panel2, borderBottom: brBorder(t),
              }}>
                <th style={{ padding: '8px 18px', fontWeight: 700, width: 28 }}>·</th>
                <th style={{ padding: '8px 12px', fontWeight: 700 }}>Room</th>
                <th style={{ padding: '8px 12px', fontWeight: 700, width: 130 }}>ID</th>
                <th style={{ padding: '8px 12px', fontWeight: 700, width: 80, textAlign: 'right' }}>Peers</th>
                <th style={{ padding: '8px 12px', fontWeight: 700 }}>Last message</th>
                <th style={{ padding: '8px 18px', fontWeight: 700, width: 60, textAlign: 'right' }}>·</th>
              </tr>
            </thead>
            <tbody>
              {window.CHAT_DATA.rooms.map((r, i) => (
                <tr key={r.id} onClick={() => onOpenRoom(r)} style={{
                  cursor: 'pointer', borderBottom: brBorder(t, 1),
                  background: i % 2 ? 'transparent' : t.panel2,
                }}
                onMouseEnter={e => e.currentTarget.style.background = t.accent}
                onMouseLeave={e => e.currentTarget.style.background = i % 2 ? 'transparent' : t.panel2}>
                  <td style={{ padding: '12px 18px', verticalAlign: 'top' }}>
                    <span style={{
                      width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      border: brBorder(t, 1), fontFamily: BR_MONO, fontWeight: 700, fontSize: 12,
                    }}>{r.locked ? '🔒' : '#'}</span>
                  </td>
                  <td style={{ padding: '12px 12px', verticalAlign: 'top' }}>
                    <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: -0.2 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: t.dim, marginTop: 2 }}>{r.desc}</div>
                  </td>
                  <td style={{ padding: '12px 12px', verticalAlign: 'top', fontFamily: BR_MONO, fontSize: 12, color: t.dim }}>{r.id}</td>
                  <td style={{ padding: '12px 12px', verticalAlign: 'top', textAlign: 'right', fontFamily: BR_MONO, fontWeight: 700 }}>{r.members}</td>
                  <td style={{ padding: '12px 12px', verticalAlign: 'top', fontSize: 12 }}>
                    <span style={{ fontWeight: 700 }}>{r.last.who}</span>
                    <span style={{ color: t.dim }}> · {r.last.text}</span>
                  </td>
                  <td style={{ padding: '12px 18px', verticalAlign: 'top', textAlign: 'right' }}>
                    {r.unread > 0
                      ? <span style={{ background: t.fg, color: t.bg, padding: '2px 7px', fontFamily: BR_MONO, fontWeight: 700, fontSize: 11 }}>{r.unread}</span>
                      : <span style={{ color: t.dim2, fontFamily: BR_MONO, fontSize: 11 }}>{r.last.t}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <BrStatusBar t={t} />
      </div>
    </BrShell>
  );
}

function BrTopBar({ t, crumb, onLogout, onToggleTheme, theme }) {
  return (
    <div style={{
      borderBottom: brBorder(t), padding: '12px 22px',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      <div style={{
        background: t.fg, color: t.bg,
        padding: '4px 10px', fontWeight: 900, letterSpacing: -0.5, fontSize: 16,
        fontFamily: BR_MONO,
      }}>ANONYMOUSE</div>
      <span style={{ fontFamily: BR_MONO, color: t.dim, fontSize: 12, letterSpacing: 1 }}>/</span>
      <span style={{ fontFamily: BR_MONO, fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>{crumb}</span>
      <div style={{ flex: 1 }}></div>
      <span style={{ fontFamily: BR_MONO, fontSize: 12, color: t.dim }}>YOU · anon-44</span>
      <button onClick={onToggleTheme} style={{ ...brBtn(t, 'ghost'), padding: '8px 12px' }}>{theme === 'dark' ? '☀' : '☾'}</button>
      <button onClick={onLogout} style={{ ...brBtn(t, 'ghost'), padding: '8px 14px' }}>↪ EXIT</button>
    </div>
  );
}

// ───────── CREATE ─────────
function BrCreate({ theme, accent, onBack, onConfirm, onToggleTheme, onLogout }) {
  const t = BR_THEMES[theme];
  const [roomId, setRoomId] = brUseState(window.genRoomId());
  const [name, setName] = brUseState('late-night');
  const [desc, setDesc] = brUseState('insomniacs only · no pings after midnight');
  const [pass, setPass] = brUseState('');
  const [visibility, setVisibility] = brUseState('unlisted');
  const [server, setServer] = brUseState('aurora');

  return (
    <BrShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        <BrTopBar t={t} crumb={`ROOMS / NEW`} onLogout={onLogout} onToggleTheme={onToggleTheme} theme={theme} />
        <div style={{ flex: 1, overflow: 'auto', display: 'grid', gridTemplateColumns: '1.3fr 1fr', minHeight: 0 }}>
          {/* Form column */}
          <div style={{ padding: '24px 30px', borderRight: brBorder(t) }}>
            <button onClick={onBack} style={{
              background: 'transparent', border: 'none', color: t.fg,
              fontFamily: BR_MONO, fontSize: 12, fontWeight: 700, letterSpacing: 1,
              cursor: 'pointer', padding: 0, marginBottom: 16,
            }}>← BACK</button>
            <h1 style={{ margin: 0, fontSize: 44, fontWeight: 900, letterSpacing: -1.5, textTransform: 'uppercase', lineHeight: 0.95 }}>
              Create<br />a room.
            </h1>
            <p style={{ fontFamily: BR_MONO, fontSize: 12, color: t.dim, marginTop: 10, letterSpacing: 0.5, maxWidth: 440 }}>
              Rooms exist while one peer keeps them alive. Settings can't be changed later — pick deliberately.
            </p>

            <div style={{ marginTop: 24, display: 'grid', gap: 14 }}>
              <BrField t={t} label="Room ID" required>
                <div style={{ display: 'flex' }}>
                  <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={brInput(t, true)} />
                  <button onClick={() => setRoomId(window.genRoomId())} style={{ ...brBtn(t, 'ghost'), borderLeft: 'none' }}>↻ NEW</button>
                  <button style={{ ...brBtn(t, 'ghost'), borderLeft: 'none' }}>⎘ COPY</button>
                </div>
              </BrField>
              <BrField t={t} label="Name" optional>
                <input value={name} onChange={e => setName(e.target.value)} style={brInput(t)} />
              </BrField>
              <BrField t={t} label="Description" optional>
                <input value={desc} onChange={e => setDesc(e.target.value)} style={brInput(t)} />
              </BrField>
              <BrField t={t} label="Password" optional>
                <input type="password" value={pass} onChange={e => setPass(e.target.value)} style={brInput(t)} placeholder="—" />
              </BrField>
              <BrField t={t} label="Visibility" required>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', border: brBorder(t) }}>
                  {[
                    ['unlisted', 'Unlisted', 'ID only'],
                    ['public', 'Public', 'In discovery'],
                    ['invite', 'Invite', 'Sealed'],
                  ].map(([v, l, h], i) => (
                    <button key={v} onClick={() => setVisibility(v)} style={{
                      background: visibility === v ? t.accent : 'transparent',
                      color: visibility === v ? t.accentInk : t.fg,
                      border: 'none', borderLeft: i === 0 ? 'none' : brBorder(t, 1),
                      padding: '12px 14px', cursor: 'pointer', textAlign: 'left',
                      fontFamily: BR_MONO,
                    }}>
                      <div style={{ fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', fontSize: 12 }}>{l}</div>
                      <div style={{ fontSize: 11, marginTop: 2, opacity: 0.8 }}>{h}</div>
                    </button>
                  ))}
                </div>
              </BrField>
              <BrField t={t} label="Server" required>
                <select value={server} onChange={e => setServer(e.target.value)} style={{ ...brInput(t), appearance: 'none', paddingRight: 30 }}>
                  {window.CHAT_DATA.servers.map(s => (
                    <option key={s.id} value={s.id}>{s.label} — {s.region} · {s.peers} peers · {s.latency}ms</option>
                  ))}
                </select>
              </BrField>

              <div style={{ marginTop: 6, display: 'flex', gap: 0 }}>
                <button onClick={onConfirm} style={{ ...brBtn(t), flex: 1, padding: '16px 24px', fontSize: 14 }}>
                  + CREATE &amp; ENTER →
                </button>
                <button onClick={onBack} style={{ ...brBtn(t, 'ghost'), borderLeft: 'none' }}>CANCEL</button>
              </div>
            </div>
          </div>

          {/* Preview column */}
          <div style={{ padding: '24px 30px', background: t.panel2 }}>
            <div style={{
              fontFamily: BR_MONO, fontSize: 11, letterSpacing: 1.5, fontWeight: 700,
              textTransform: 'uppercase', marginBottom: 12,
            }}>↓ Preview · how peers will see it</div>
            <div style={{
              border: brBorder(t), background: t.bg, padding: 18,
              display: 'flex', flexDirection: 'column', gap: 12,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{
                  width: 38, height: 38, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  border: brBorder(t), fontFamily: BR_MONO, fontWeight: 900, fontSize: 16,
                }}>{pass ? '🔒' : '#'}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: 18, textTransform: 'uppercase', letterSpacing: -0.5 }}>{name || 'UNTITLED'}</div>
                  <div style={{ fontFamily: BR_MONO, fontSize: 11, color: t.dim }}>{roomId}</div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 13 }}>{desc || <span style={{ color: t.dim }}>no description</span>}</p>
            </div>

            <table style={{ marginTop: 18, width: '100%', borderCollapse: 'collapse', fontFamily: BR_MONO, fontSize: 12 }}>
              <tbody>
                {[
                  ['VISIBILITY', visibility],
                  ['SERVER',     window.CHAT_DATA.servers.find(s => s.id === server)?.label],
                  ['PASSWORD',   pass ? 'set' : 'none'],
                  ['ENCRYPTION', 'xchacha20-poly1305'],
                  ['YOU',        'anon-44 (op)'],
                ].map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: brBorder(t, 1) }}>
                    <td style={{ padding: '8px 0', color: t.dim, letterSpacing: 1, fontWeight: 700 }}>{k}</td>
                    <td style={{ padding: '8px 0', fontWeight: 700, textAlign: 'right' }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <BrStatusBar t={t} />
      </div>
    </BrShell>
  );
}

// ───────── ROOM ─────────
function BrRoom({ theme, accent, room, onBack, onToggleTheme, onLogout, onCreate }) {
  const t = BR_THEMES[theme];
  const r = room || window.CHAT_DATA.rooms[0];

  return (
    <BrShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        <BrTopBar t={t} crumb={`ROOMS / ${r.name.toUpperCase()}`} onLogout={onLogout} onToggleTheme={onToggleTheme} theme={theme} />
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '220px 1fr 200px', minHeight: 0 }}>
          {/* Room list sidebar */}
          <aside style={{ borderRight: brBorder(t), overflow: 'auto' }}>
            <div style={{
              padding: '10px 14px', borderBottom: brBorder(t),
              fontFamily: BR_MONO, fontSize: 11, fontWeight: 700, letterSpacing: 1.5,
              textTransform: 'uppercase', display: 'flex', alignItems: 'center',
            }}>
              <span>Rooms</span>
              <div style={{ flex: 1 }}></div>
              <button onClick={onCreate} style={{ background: t.fg, color: t.bg, border: 'none', padding: '2px 8px', fontFamily: BR_MONO, fontWeight: 900, cursor: 'pointer' }}>+</button>
            </div>
            {window.CHAT_DATA.rooms.map(rr => (
              <div key={rr.id} onClick={() => rr.id !== r.id && onBack(rr)} style={{
                padding: '10px 14px', borderBottom: brBorder(t, 1), cursor: 'pointer',
                background: rr.id === r.id ? t.fg : 'transparent',
                color: rr.id === r.id ? t.bg : t.fg,
              }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>#{rr.name}</span>
                  <div style={{ flex: 1 }}></div>
                  {rr.unread > 0 && <span style={{
                    background: rr.id === r.id ? t.bg : t.fg,
                    color: rr.id === r.id ? t.fg : t.bg,
                    padding: '0 5px', fontFamily: BR_MONO, fontSize: 10, fontWeight: 700,
                  }}>{rr.unread}</span>}
                </div>
                <div style={{ fontFamily: BR_MONO, fontSize: 10, opacity: 0.7, marginTop: 2 }}>{rr.id}</div>
              </div>
            ))}
          </aside>

          {/* Chat column */}
          <main style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <header style={{ padding: '14px 22px', borderBottom: brBorder(t), display: 'flex', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: 22, textTransform: 'uppercase', letterSpacing: -0.5 }}>#{r.name}</div>
                <div style={{ fontFamily: BR_MONO, fontSize: 11, color: t.dim, letterSpacing: 0.5, marginTop: 2 }}>
                  {r.id} · {r.members} PEERS · {r.desc}
                </div>
              </div>
              <div style={{ flex: 1 }}></div>
              <button style={brBtn(t, 'ghost')}>⎘ SHARE</button>
              <button style={brBtn(t, 'ghost')}>⋯</button>
            </header>
            <div style={{ flex: 1, overflow: 'auto', padding: '16px 22px' }}>
              <div style={{
                fontFamily: BR_MONO, fontSize: 11, letterSpacing: 1, color: t.dim,
                textAlign: 'center', padding: '6px 0 16px',
              }}>━━ ENCRYPTED · SESSION KEY DERIVED ━━</div>
              {window.CHAT_DATA.messages.map(m => (
                <div key={m.id} style={{
                  display: 'grid', gridTemplateColumns: '110px 50px 1fr', gap: 12,
                  padding: '6px 0', borderBottom: brBorder(t, 1),
                  background: m.self ? t.panel2 : 'transparent',
                  marginLeft: m.self ? -22 : 0,
                  marginRight: m.self ? -22 : 0,
                  paddingLeft: m.self ? 22 : 0,
                  paddingRight: m.self ? 22 : 0,
                }}>
                  <div style={{ fontFamily: BR_MONO, fontWeight: 700, fontSize: 13, color: m.self ? t.accent : t.fg }}>
                    {m.self ? `▶ ${m.who}` : m.who}
                  </div>
                  <div style={{ fontFamily: BR_MONO, fontSize: 11, color: t.dim }}>{m.t}</div>
                  <div style={{ fontSize: 14 }}>{m.text}</div>
                </div>
              ))}
              <div style={{
                fontFamily: BR_MONO, fontSize: 11, color: t.dim,
                padding: '12px 0', letterSpacing: 0.5,
              }}>▶ fox typing<span style={{ animation: 'br-blink 1s steps(2,end) infinite' }}>_</span></div>
              <style>{`@keyframes br-blink{50%{opacity:0}}`}</style>
            </div>
            <div style={{ padding: 0, borderTop: brBorder(t) }}>
              <div style={{ display: 'flex' }}>
                <span style={{
                  padding: '12px 14px', background: t.fg, color: t.bg, fontFamily: BR_MONO, fontWeight: 900,
                  borderRight: brBorder(t),
                }}>&gt;</span>
                <input placeholder={`Message #${r.name}…  ↵ to send`} style={{
                  flex: 1, padding: '12px 14px', background: t.bg, color: t.fg,
                  border: 'none', outline: 'none', fontFamily: BR_MONO, fontSize: 13,
                }} />
                <button style={{ ...brBtn(t), borderLeft: brBorder(t), borderRight: 'none', borderTop: 'none', borderBottom: 'none', padding: '12px 20px' }}>
                  SEND ↵
                </button>
              </div>
            </div>
          </main>

          {/* Members */}
          <aside style={{ borderLeft: brBorder(t), overflow: 'auto' }}>
            <div style={{
              padding: '10px 14px', borderBottom: brBorder(t),
              fontFamily: BR_MONO, fontSize: 11, fontWeight: 700, letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}>Peers · {window.CHAT_DATA.members.length}</div>
            {window.CHAT_DATA.members.map(m => (
              <div key={m.name} style={{
                padding: '8px 14px', borderBottom: brBorder(t, 1),
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span style={{
                  width: 8, height: 8,
                  background: m.status === 'online' ? t.accent : m.status === 'idle' ? t.dim : t.dim2,
                  border: brBorder(t, 1),
                }}></span>
                <span style={{
                  fontFamily: BR_MONO, fontSize: 13,
                  fontWeight: m.name === 'you' ? 900 : 700,
                  textDecoration: m.name === 'you' ? 'underline' : 'none',
                }}>{m.name}</span>
                {m.role && <span style={{
                  background: t.fg, color: t.bg, fontFamily: BR_MONO,
                  fontSize: 9, fontWeight: 900, padding: '0 4px', letterSpacing: 1,
                }}>{m.role.toUpperCase()}</span>}
              </div>
            ))}
          </aside>
        </div>
        <BrStatusBar t={t} />
      </div>
    </BrShell>
  );
}

// ───────── MOBILE ─────────
function BrutalistMobile({ theme, accent, onToggleTheme }) {
  const t = BR_THEMES[theme];
  const [screen, setScreen] = brUseState('main');
  const [activeRoom, setActiveRoom] = brUseState(window.CHAT_DATA.rooms[0]);

  if (screen === 'room') {
    const r = activeRoom;
    return (
      <BrShell theme={theme} accent={accent}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 14px', borderBottom: brBorder(t), display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => setScreen('main')} style={{ ...brBtn(t, 'ghost'), padding: '6px 10px', fontSize: 14 }}>←</button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 900, fontSize: 16, textTransform: 'uppercase' }}>#{r.name}</div>
              <div style={{ fontFamily: BR_MONO, fontSize: 10, color: t.dim }}>{r.members} PEERS · {r.id}</div>
            </div>
            <button onClick={onToggleTheme} style={{ ...brBtn(t, 'ghost'), padding: '6px 10px' }}>{theme === 'dark' ? '☀' : '☾'}</button>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '10px 12px' }}>
            {window.CHAT_DATA.messages.slice(0, 7).map(m => (
              <div key={m.id} style={{
                padding: '8px 0', borderBottom: brBorder(t, 1),
                display: 'grid', gridTemplateColumns: '1fr 50px',
                background: m.self ? t.panel2 : 'transparent',
                marginLeft: m.self ? -12 : 0, marginRight: m.self ? -12 : 0, paddingLeft: m.self ? 12 : 0, paddingRight: m.self ? 12 : 0,
              }}>
                <div>
                  <div style={{ fontFamily: BR_MONO, fontWeight: 700, fontSize: 12, color: m.self ? t.accent : t.fg }}>{m.who}</div>
                  <div style={{ fontSize: 13, marginTop: 2 }}>{m.text}</div>
                </div>
                <div style={{ fontFamily: BR_MONO, fontSize: 10, color: t.dim, textAlign: 'right' }}>{m.t}</div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: brBorder(t), display: 'flex' }}>
            <span style={{ padding: '10px 12px', background: t.fg, color: t.bg, fontFamily: BR_MONO, fontWeight: 900 }}>&gt;</span>
            <input placeholder="Message…" style={{ flex: 1, padding: '10px 12px', background: t.bg, color: t.fg, border: 'none', outline: 'none', fontFamily: BR_MONO, fontSize: 13 }} />
            <button style={{ ...brBtn(t), padding: '10px 14px' }}>↵</button>
          </div>
        </div>
      </BrShell>
    );
  }

  return (
    <BrShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 14px', borderBottom: brBorder(t), display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            background: t.fg, color: t.bg,
            padding: '3px 8px', fontWeight: 900, fontSize: 14,
            fontFamily: BR_MONO,
          }}>ANONYMOUSE</div>
          <div style={{ flex: 1 }}></div>
          <button onClick={onToggleTheme} style={{ ...brBtn(t, 'ghost'), padding: '6px 10px' }}>{theme === 'dark' ? '☀' : '☾'}</button>
          <button style={{ ...brBtn(t), padding: '6px 10px' }}>+</button>
        </div>
        <div style={{ padding: '8px 14px', borderBottom: brBorder(t), fontFamily: BR_MONO, fontSize: 11, letterSpacing: 1.2, fontWeight: 700 }}>
          / FILTER ROOMS
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {window.CHAT_DATA.rooms.map((r, i) => (
            <div key={r.id} onClick={() => { setActiveRoom(r); setScreen('room'); }} style={{
              padding: '12px 14px', borderBottom: brBorder(t, 1), cursor: 'pointer',
              background: i % 2 ? 'transparent' : t.panel2,
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontWeight: 900, fontSize: 15, textTransform: 'uppercase' }}>#{r.name}</span>
                <div style={{ flex: 1 }}></div>
                <span style={{ fontFamily: BR_MONO, fontSize: 10, color: t.dim }}>{r.last.t}</span>
                {r.unread > 0 && <span style={{ background: t.fg, color: t.bg, padding: '0 5px', fontFamily: BR_MONO, fontSize: 10, fontWeight: 700 }}>{r.unread}</span>}
              </div>
              <div style={{ fontFamily: BR_MONO, fontSize: 10, color: t.dim, marginTop: 2 }}>{r.id} · {r.members} PEERS</div>
              <div style={{ fontSize: 12, marginTop: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <span style={{ fontWeight: 700 }}>{r.last.who}</span>
                <span style={{ color: t.dim }}> · {r.last.text}</span>
              </div>
            </div>
          ))}
        </div>
        <BrStatusBar t={t} />
      </div>
    </BrShell>
  );
}

// ───────── ENTRY ─────────
function BrutalistProto({ initialScreen = 'login', mobile = false, theme: initTheme = 'light', accent }) {
  const [screen, setScreen] = brUseState(initialScreen);
  const [theme, setTheme] = brUseState(initTheme);
  const [activeRoom, setActiveRoom] = brUseState(window.CHAT_DATA.rooms[0]);
  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light');
  const props = { theme, accent, onToggleTheme: toggle };

  if (mobile) return <BrutalistMobile {...props} />;

  if (screen === 'login')  return <BrLogin {...props} onJoin={() => setScreen('main')} onCreate={() => setScreen('main')} />;
  if (screen === 'create') return <BrCreate {...props} onBack={() => setScreen('main')} onConfirm={() => setScreen('main')} onLogout={() => setScreen('login')} />;
  if (screen === 'main')   return <BrMain {...props} onOpenRoom={(r) => { setActiveRoom(r); setScreen('room'); }} onCreate={() => setScreen('create')} onLogout={() => setScreen('login')} />;
  if (screen === 'room')   return <BrRoom {...props} room={activeRoom} onBack={(r) => { if (r) setActiveRoom(r); else setScreen('main'); }}
                                          onCreate={() => setScreen('create')} onLogout={() => setScreen('login')} />;
  return null;
}

window.BrutalistProto = BrutalistProto;
