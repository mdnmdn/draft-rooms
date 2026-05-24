// Modern minimal variation
// Sidebar layout, soft borders, generous spacing, comfortable density
const { useState: mnUseState, useEffect: mnUseEffect, useRef: mnUseRef } = React;

const MN_THEMES = {
  light: {
    bg: '#fbfaf7',
    panel: '#ffffff',
    panel2: '#f4f2ee',
    sidebar: '#f6f4ef',
    border: '#e8e4dc',
    borderStrong: '#d4cfc4',
    fg: '#1a1815',
    fg2: '#3d3a35',
    dim: '#827d72',
    dim2: '#a8a298',
    accent: 'var(--mn-accent, #d97757)',
    accentSoft: 'var(--mn-accent-soft, #fbeae3)',
    online: '#3a8c5f',
    youBg: '#fef3ed',
    chip: '#efece5',
  },
  dark: {
    bg: '#17181a',
    panel: '#1d1f22',
    panel2: '#25282c',
    sidebar: '#15161a',
    border: '#2a2e34',
    borderStrong: '#3a3f47',
    fg: '#eceae4',
    fg2: '#c9c5bd',
    dim: '#8a857a',
    dim2: '#5e5a52',
    accent: 'var(--mn-accent, #e8a47c)',
    accentSoft: 'var(--mn-accent-soft, #2a221c)',
    online: '#7dc296',
    youBg: '#23201d',
    chip: '#2a2d31',
  },
};

const MN_FONT = '"IBM Plex Sans", ui-sans-serif, system-ui, -apple-system, sans-serif';
const MN_MONO = '"IBM Plex Mono", ui-monospace, SF Mono, monospace';

function MnShell({ theme, accent, children, onToggleTheme }) {
  const t = MN_THEMES[theme];
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: t.bg, color: t.fg,
      fontFamily: MN_FONT, fontSize: 14, lineHeight: 1.45,
      ['--mn-accent']: accent?.accent,
      ['--mn-accent-soft']: accent?.accentSoft,
    }}>
      {children}
    </div>
  );
}

// Logo mark
const MnLogo = ({ t, size = 22 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
    <div style={{
      width: size, height: size, borderRadius: size / 2,
      background: t.accent, position: 'relative',
      boxShadow: `inset 0 0 0 4px ${t.bg}, inset 0 0 0 5px ${t.accent}`,
    }}></div>
    <span style={{ fontWeight: 600, fontSize: size * 0.82, letterSpacing: -0.3, color: t.fg }}>anonymouse</span>
  </div>
);

const mnInput = (t) => ({
  background: t.panel, color: t.fg,
  border: `1px solid ${t.border}`, borderRadius: 8,
  padding: '10px 12px', fontFamily: MN_FONT, fontSize: 14,
  width: '100%', outline: 'none', boxSizing: 'border-box',
});
const mnInputMono = (t) => ({ ...mnInput(t), fontFamily: MN_MONO, letterSpacing: 0.5 });

const mnBtn = (t, kind = 'primary') => kind === 'primary' ? ({
  background: t.accent, color: '#fff',
  border: 'none', borderRadius: 8, padding: '10px 18px',
  fontFamily: MN_FONT, fontSize: 14, fontWeight: 600, cursor: 'pointer',
}) : ({
  background: t.panel, color: t.fg,
  border: `1px solid ${t.borderStrong}`, borderRadius: 8,
  padding: '10px 18px', fontFamily: MN_FONT, fontSize: 14, cursor: 'pointer',
});

// ───────── LOGIN ─────────
function MnLogin({ theme, accent, onJoin, onCreate, onToggleTheme }) {
  const t = MN_THEMES[theme];
  const [mode, setMode] = mnUseState('join');
  const [roomId, setRoomId] = mnUseState('7HQ-3KX-9MR');
  const [name, setName] = mnUseState('');
  const [desc, setDesc] = mnUseState('');
  const [pass, setPass] = mnUseState('');
  const [nick, setNick] = mnUseState('');
  const [server, setServer] = mnUseState('aurora');

  return (
    <MnShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        {/* Left brand panel */}
        <div style={{
          flex: '0 0 44%', background: t.sidebar,
          borderRight: `1px solid ${t.border}`,
          padding: '32px 40px', display: 'flex', flexDirection: 'column',
        }}>
          <MnLogo t={t} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 380 }}>
            <h1 style={{
              fontSize: 38, lineHeight: 1.1, margin: 0, fontWeight: 500, letterSpacing: -0.8,
              textWrap: 'balance', color: t.fg,
            }}>
              Talk to anyone.<br />
              <span style={{ color: t.dim }}>No accounts. No server.</span>
            </h1>
            <p style={{ color: t.fg2, marginTop: 18, fontSize: 15, lineHeight: 1.55, textWrap: 'pretty' }}>
              anonymouse rooms live on a peer-to-peer mesh. Share a room ID with someone, agree on a password
              if you want, and that's the whole handshake.
            </p>
            <div style={{ display: 'flex', gap: 22, marginTop: 28, color: t.dim, fontSize: 13 }}>
              <span>● End-to-end encrypted</span>
              <span>● No phone, no email</span>
            </div>
          </div>
          <div style={{ color: t.dim2, fontSize: 12, fontFamily: MN_MONO }}>
            v0.4.1 · build a3f2c1 · aurora.p2p · 1284 peers online
          </div>
        </div>

        {/* Right form panel */}
        <div style={{ flex: 1, padding: '32px 56px', overflow: 'auto', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 24, right: 32 }}>
            <button onClick={onToggleTheme} style={{
              ...mnBtn(t, 'ghost'), padding: '6px 12px', fontSize: 13, borderRadius: 999, borderColor: t.border,
            }}>{theme === 'dark' ? '☀ Light' : '☾ Dark'}</button>
          </div>

          {/* Mode segmented */}
          <div style={{
            display: 'inline-flex', background: t.panel2, borderRadius: 999, padding: 3, marginTop: 20,
          }}>
            {['join', 'create'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                background: mode === m ? t.panel : 'transparent',
                color: mode === m ? t.fg : t.dim,
                border: 'none', padding: '7px 18px', borderRadius: 999,
                fontFamily: MN_FONT, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                boxShadow: mode === m ? '0 1px 3px rgba(0,0,0,.06)' : 'none',
              }}>{m === 'join' ? 'Join a room' : 'Create a room'}</button>
            ))}
          </div>

          <h2 style={{ fontSize: 24, fontWeight: 500, margin: '20px 0 4px', letterSpacing: -0.3 }}>
            {mode === 'join' ? 'Join a room' : 'Create a new room'}
          </h2>
          <p style={{ color: t.dim, margin: 0, fontSize: 14 }}>
            {mode === 'join' ? 'Drop in with a room ID someone shared.' : 'You\'ll be the first peer. Share the ID afterwards.'}
          </p>

          <div style={{ display: 'grid', gap: 16, marginTop: 24, maxWidth: 480 }}>
            <MnField label="Room ID" hint={mode === 'create' ? 'Auto-generated. Edit or regenerate.' : 'Paste or type the ID someone shared.'}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={mnInputMono(t)} placeholder="XXX-XXX-XXX" />
                <button onClick={() => setRoomId(window.genRoomId())} style={{ ...mnBtn(t, 'ghost'), padding: '0 14px', whiteSpace: 'nowrap' }}>↻ Regen</button>
              </div>
            </MnField>

            {mode === 'create' && (
              <>
                <MnField label="Name" hint="Optional. What peers see in their list." optional>
                  <input value={name} onChange={e => setName(e.target.value)} style={mnInput(t)} placeholder="late-night" />
                </MnField>
                <MnField label="Description" hint="Optional. One line." optional>
                  <input value={desc} onChange={e => setDesc(e.target.value)} style={mnInput(t)} placeholder="insomniacs only" />
                </MnField>
              </>
            )}

            <MnField label="Password" hint="Optional. Derives the encryption key for this room." optional>
              <input type="password" value={pass} onChange={e => setPass(e.target.value)} style={mnInput(t)} placeholder="—" />
            </MnField>

            <MnField label="Nickname" hint="Ephemeral — changes per session.">
              <input value={nick} onChange={e => setNick(e.target.value)} style={mnInput(t)} placeholder="anon-44" />
            </MnField>

            <MnField label="Server" hint="Closer servers = lower latency.">
              <select value={server} onChange={e => setServer(e.target.value)} style={{
                ...mnInput(t), appearance: 'none',
                backgroundImage: `linear-gradient(45deg, transparent 50%, ${t.dim} 50%), linear-gradient(135deg, ${t.dim} 50%, transparent 50%)`,
                backgroundPosition: `calc(100% - 18px) 50%, calc(100% - 13px) 50%`,
                backgroundSize: '5px 5px',
                backgroundRepeat: 'no-repeat',
                paddingRight: 32,
              }}>
                {window.CHAT_DATA.servers.map(s => (
                  <option key={s.id} value={s.id}>{s.label} — {s.region} · {s.peers.toLocaleString()} peers · {s.latency}ms</option>
                ))}
              </select>
            </MnField>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button onClick={mode === 'join' ? onJoin : onCreate} style={mnBtn(t)}>
                {mode === 'join' ? 'Join room →' : 'Create room →'}
              </button>
              <div style={{ alignSelf: 'center', color: t.dim, fontSize: 13 }}>or press ↵</div>
            </div>
          </div>
        </div>
      </div>
    </MnShell>
  );
}

function MnField({ label, hint, optional, children }) {
  return (
    <label style={{ display: 'block' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: -0.1 }}>{label}</span>
        {optional && <span style={{ fontSize: 11, color: 'inherit', opacity: 0.5 }}>optional</span>}
      </div>
      {children}
      {hint && <div style={{ fontSize: 12, color: 'inherit', opacity: 0.6, marginTop: 5 }}>{hint}</div>}
    </label>
  );
}

// ───────── Sidebar (shared by Main, Create, Room) ─────────
function MnSidebar({ t, activeId, onPickRoom, onCreate, onLogout, compact = false }) {
  const rooms = window.CHAT_DATA.rooms;
  return (
    <aside style={{
      flex: compact ? '0 0 240px' : '0 0 280px', minWidth: 0,
      background: t.sidebar, borderRight: `1px solid ${t.border}`,
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ padding: '18px 18px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <MnLogo t={t} size={18} />
        <div style={{ flex: 1 }}></div>
        <button onClick={onCreate} title="New room" style={{
          width: 28, height: 28, borderRadius: 8, border: `1px solid ${t.border}`,
          background: t.panel, color: t.fg, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 500,
        }}>+</button>
      </div>
      <div style={{ padding: '0 12px 8px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, background: t.panel,
          padding: '7px 10px', borderRadius: 8, border: `1px solid ${t.border}`,
        }}>
          <span style={{ color: t.dim }}>⌕</span>
          <input placeholder="Search rooms…" style={{
            background: 'transparent', border: 'none', outline: 'none',
            color: t.fg, fontFamily: MN_FONT, fontSize: 13, flex: 1,
          }} />
          <span style={{ color: t.dim2, fontSize: 11, fontFamily: MN_MONO }}>⌘K</span>
        </div>
      </div>
      <div style={{ padding: '8px 14px 6px', color: t.dim, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', fontWeight: 600 }}>
        Joined · {rooms.length}
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '0 8px' }}>
        {rooms.map(r => (
          <div key={r.id} onClick={() => onPickRoom(r)} style={{
            padding: '8px 10px', borderRadius: 8, cursor: 'pointer',
            background: r.id === activeId ? t.accentSoft : 'transparent',
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 1,
          }}>
            <span style={{
              width: 22, height: 22, borderRadius: 6, background: t.panel2,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: t.dim, fontSize: 12, fontWeight: 600, fontFamily: MN_MONO, flex: '0 0 22px',
            }}>{r.locked ? '🔒' : '#'}</span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'baseline' }}>
                <span style={{ color: t.fg, fontWeight: 500, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</span>
                <div style={{ flex: 1 }}></div>
                <span style={{ color: t.dim2, fontSize: 11 }}>{r.last.t}</span>
              </div>
              <div style={{ color: t.dim, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {r.last.who}: {r.last.text}
              </div>
            </div>
            {r.unread > 0 && (
              <span style={{
                background: t.accent, color: '#fff', borderRadius: 999,
                padding: '1px 7px', fontSize: 11, fontWeight: 600, flex: '0 0 auto',
              }}>{r.unread}</span>
            )}
          </div>
        ))}
      </div>
      {/* Footer / identity */}
      <div style={{
        padding: '12px 16px', borderTop: `1px solid ${t.border}`,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 999, background: t.accent, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 600, fontSize: 13,
        }}>a</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>anon-44</div>
          <div style={{ fontSize: 11, color: t.dim, display: 'flex', gap: 5, alignItems: 'center' }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: t.online }}></span>
            aurora.p2p · 24ms
          </div>
        </div>
        <button onClick={onLogout} title="Sign out" style={{
          background: 'transparent', border: 'none', color: t.dim,
          cursor: 'pointer', fontSize: 16, padding: 4,
        }}>↪</button>
      </div>
    </aside>
  );
}

// ───────── MAIN ─────────
function MnMain({ theme, accent, onOpenRoom, onCreate, onLogout, onToggleTheme }) {
  const t = MN_THEMES[theme];
  return (
    <MnShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        <MnSidebar t={t} onPickRoom={onOpenRoom} onCreate={onCreate} onLogout={onLogout} />
        {/* Main: grid of room cards */}
        <main style={{ flex: 1, overflow: 'auto', padding: '24px 32px', position: 'relative' }}>
          <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 500, letterSpacing: -0.4 }}>Your rooms</h1>
            <span style={{
              fontSize: 12, color: t.dim, padding: '3px 9px', background: t.chip,
              borderRadius: 999, fontFamily: MN_MONO,
            }}>{window.CHAT_DATA.rooms.length}</span>
            <div style={{ flex: 1 }}></div>
            <button onClick={onToggleTheme} style={{ ...mnBtn(t, 'ghost'), padding: '6px 12px', fontSize: 13, borderRadius: 999 }}>
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>
            <button onClick={onCreate} style={mnBtn(t)}>＋ New room</button>
          </header>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14,
          }}>
            {window.CHAT_DATA.rooms.map(r => (
              <article key={r.id} onClick={() => onOpenRoom(r)} style={{
                padding: 18, background: t.panel, borderRadius: 14,
                border: `1px solid ${t.border}`, cursor: 'pointer',
                transition: 'border-color .12s, transform .12s',
                display: 'flex', flexDirection: 'column', gap: 12, minHeight: 168,
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = t.borderStrong; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, background: t.accentSoft,
                    color: t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: MN_MONO, fontWeight: 600,
                  }}>{r.locked ? '🔒' : '#'}</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.2 }}>{r.name}</div>
                    <div style={{ fontSize: 11, color: t.dim2, fontFamily: MN_MONO }}>{r.id}</div>
                  </div>
                  {r.unread > 0 && (
                    <span style={{
                      background: t.accent, color: '#fff', borderRadius: 999,
                      padding: '2px 9px', fontSize: 11, fontWeight: 600,
                    }}>{r.unread}</span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 13, color: t.fg2, lineHeight: 1.45, flex: 1 }}>{r.desc}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: t.dim, fontSize: 12 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: 999, background: t.online }}></span>
                    {r.members} peers
                  </span>
                  <span style={{ color: t.dim2 }}>·</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {r.last.who}: {r.last.text}
                  </span>
                  <span style={{ color: t.dim2, flex: '0 0 auto' }}>{r.last.t}</span>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    </MnShell>
  );
}

// ───────── CREATE ─────────
function MnCreate({ theme, accent, onBack, onConfirm, onPickRoom, onLogout, onToggleTheme }) {
  const t = MN_THEMES[theme];
  const [roomId, setRoomId] = mnUseState(window.genRoomId());
  const [name, setName] = mnUseState('late-night');
  const [desc, setDesc] = mnUseState('insomniacs only · no pings after midnight');
  const [pass, setPass] = mnUseState('');
  const [visibility, setVisibility] = mnUseState('unlisted');
  const [server, setServer] = mnUseState('aurora');

  return (
    <MnShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        <MnSidebar t={t} onPickRoom={onPickRoom} onCreate={() => {}} onLogout={onLogout} />
        <main style={{ flex: 1, overflow: 'auto', padding: '24px 32px' }}>
          <button onClick={onBack} style={{
            background: 'transparent', border: 'none', color: t.dim, cursor: 'pointer',
            fontFamily: MN_FONT, fontSize: 13, padding: 0, marginBottom: 14,
          }}>← Back to rooms</button>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 500, letterSpacing: -0.4 }}>Create a room</h1>
          <p style={{ color: t.dim, margin: '6px 0 24px', fontSize: 14, maxWidth: 540 }}>
            You'll be the first peer. Anyone you share the room ID with can join immediately.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, maxWidth: 900 }}>
            <div style={{ display: 'grid', gap: 18 }}>
              <MnField label="Room ID" hint="Share this with people you want in the room.">
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} style={mnInputMono(t)} />
                  <button onClick={() => setRoomId(window.genRoomId())} style={{ ...mnBtn(t, 'ghost'), padding: '0 14px', whiteSpace: 'nowrap' }}>↻ Regen</button>
                  <button style={{ ...mnBtn(t, 'ghost'), padding: '0 14px', whiteSpace: 'nowrap' }}>⎘ Copy</button>
                </div>
              </MnField>
              <MnField label="Name" hint="What peers see in their list." optional>
                <input value={name} onChange={e => setName(e.target.value)} style={mnInput(t)} placeholder="late-night" />
              </MnField>
              <MnField label="Description" hint="A single line. Markdown not allowed." optional>
                <input value={desc} onChange={e => setDesc(e.target.value)} style={mnInput(t)} placeholder="insomniacs only" />
              </MnField>
              <MnField label="Password" hint="Optional. We derive the encryption key from this — never sent." optional>
                <input type="password" value={pass} onChange={e => setPass(e.target.value)} style={mnInput(t)} placeholder="—" />
              </MnField>
              <MnField label="Visibility">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[
                    ['unlisted', 'Unlisted', 'Only people with the ID'],
                    ['public', 'Public', 'Listed in discovery'],
                    ['invite', 'Invite-only', 'Sealed envelopes'],
                  ].map(([v, l, h]) => (
                    <button key={v} onClick={() => setVisibility(v)} style={{
                      padding: '12px 14px', textAlign: 'left',
                      background: visibility === v ? t.accentSoft : t.panel,
                      border: `1px solid ${visibility === v ? t.accent : t.border}`,
                      borderRadius: 10, cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', gap: 2,
                      fontFamily: MN_FONT,
                    }}>
                      <span style={{ fontWeight: 600, fontSize: 13, color: visibility === v ? t.accent : t.fg }}>{l}</span>
                      <span style={{ fontSize: 11, color: t.dim }}>{h}</span>
                    </button>
                  ))}
                </div>
              </MnField>
              <MnField label="Server" hint="Where peers will gossip until they find each other directly.">
                <select value={server} onChange={e => setServer(e.target.value)} style={{
                  ...mnInput(t), appearance: 'none', paddingRight: 32,
                }}>
                  {window.CHAT_DATA.servers.map(s => (
                    <option key={s.id} value={s.id}>{s.label} — {s.region}</option>
                  ))}
                </select>
              </MnField>

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button onClick={onConfirm} style={mnBtn(t)}>Create &amp; enter →</button>
                <button onClick={onBack} style={mnBtn(t, 'ghost')}>Cancel</button>
              </div>
            </div>

            {/* Preview card */}
            <aside>
              <div style={{ fontSize: 12, color: t.dim, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8 }}>Preview</div>
              <div style={{
                padding: 18, background: t.panel, borderRadius: 14,
                border: `1px solid ${t.border}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, background: t.accentSoft,
                    color: t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: MN_MONO, fontWeight: 600,
                  }}>{pass ? '🔒' : '#'}</div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{name || 'untitled'}</div>
                    <div style={{ fontSize: 11, color: t.dim2, fontFamily: MN_MONO }}>{roomId}</div>
                  </div>
                </div>
                <p style={{ margin: '12px 0 0', fontSize: 13, color: t.fg2 }}>{desc || 'No description'}</p>
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px dashed ${t.border}`, display: 'grid', gap: 6, fontSize: 12, color: t.dim }}>
                  <div>Visibility · <span style={{ color: t.fg }}>{visibility}</span></div>
                  <div>Server · <span style={{ color: t.fg }}>{window.CHAT_DATA.servers.find(s => s.id === server)?.label}</span></div>
                  <div>Password · <span style={{ color: t.fg }}>{pass ? 'set · key derived' : 'none'}</span></div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: t.dim, marginTop: 12, lineHeight: 1.55 }}>
                Tip: rooms exist as long as one peer keeps them open. If the room goes dark, the ID still
                works — anyone can revive it.
              </div>
            </aside>
          </div>
        </main>
      </div>
    </MnShell>
  );
}

// ───────── ROOM ─────────
function MnRoom({ theme, accent, room, onBack, onCreate, onLogout, onToggleTheme }) {
  const t = MN_THEMES[theme];
  const r = room || window.CHAT_DATA.rooms[0];
  const [showMembers, setShowMembers] = mnUseState(true);

  return (
    <MnShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        <MnSidebar t={t} activeId={r.id} onPickRoom={(rr) => onBack(rr)} onCreate={onCreate} onLogout={onLogout} compact />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Room header */}
          <header style={{
            padding: '14px 22px', borderBottom: `1px solid ${t.border}`,
            display: 'flex', alignItems: 'center', gap: 12, background: t.panel,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, background: t.accentSoft,
              color: t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: MN_MONO, fontWeight: 600,
            }}>#</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.2 }}>{r.name}</div>
              <div style={{ fontSize: 12, color: t.dim }}>{r.desc}</div>
            </div>
            <div style={{ flex: 1 }}></div>
            <div style={{
              fontSize: 11, color: t.dim, padding: '4px 10px', background: t.chip,
              borderRadius: 999, fontFamily: MN_MONO,
            }}>{r.id}</div>
            <button onClick={() => setShowMembers(s => !s)} style={{
              ...mnBtn(t, 'ghost'), padding: '6px 12px', fontSize: 12, borderRadius: 8,
            }}>{r.members} peers</button>
            <button onClick={onToggleTheme} style={{ ...mnBtn(t, 'ghost'), padding: '6px 10px', fontSize: 13, borderRadius: 8 }}>
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </header>

          <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
            {/* Messages */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ flex: 1, overflow: 'auto', padding: '14px 22px' }}>
                <div style={{ textAlign: 'center', color: t.dim2, fontSize: 11, margin: '12px 0 18px' }}>
                  ── End-to-end encrypted · session key derived just now ──
                </div>
                <div style={{ display: 'grid', gap: 14 }}>
                  {window.CHAT_DATA.messages.map(m => (
                    <div key={m.id} style={{
                      display: 'flex', gap: 10, alignItems: 'flex-start',
                      ...(m.self ? { flexDirection: 'row-reverse' } : {}),
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 999, flex: '0 0 32px',
                        background: m.self ? t.accent : t.chip,
                        color: m.self ? '#fff' : t.fg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 600, fontSize: 13,
                      }}>{m.who[0]}</div>
                      <div style={{ maxWidth: '70%', textAlign: m.self ? 'right' : 'left' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', justifyContent: m.self ? 'flex-end' : 'flex-start', marginBottom: 3 }}>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{m.who}</span>
                          <span style={{ fontSize: 11, color: t.dim2, fontFamily: MN_MONO }}>{m.t}</span>
                        </div>
                        <div style={{
                          background: m.self ? t.accent : t.panel,
                          color: m.self ? '#fff' : t.fg,
                          padding: '9px 13px', borderRadius: 14,
                          borderTopRightRadius: m.self ? 4 : 14,
                          borderTopLeftRadius: m.self ? 14 : 4,
                          fontSize: 14, lineHeight: 1.45,
                          border: m.self ? 'none' : `1px solid ${t.border}`,
                          display: 'inline-block',
                        }}>{m.text}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ fontSize: 12, color: t.dim, paddingLeft: 42 }}>
                    <span style={{ color: t.accent }}>●</span> fox is typing…
                  </div>
                </div>
              </div>
              {/* Composer */}
              <div style={{ padding: '12px 22px 18px' }}>
                <div style={{
                  background: t.panel, border: `1px solid ${t.border}`, borderRadius: 14,
                  padding: '6px 10px 6px 14px', display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <input placeholder={`Message #${r.name}…`} style={{
                    flex: 1, background: 'transparent', border: 'none', outline: 'none',
                    color: t.fg, fontFamily: MN_FONT, fontSize: 14, padding: '8px 0',
                  }} />
                  <button style={{
                    background: 'transparent', border: 'none', color: t.dim, cursor: 'pointer', fontSize: 16,
                  }}>＋</button>
                  <button style={{
                    background: 'transparent', border: 'none', color: t.dim, cursor: 'pointer', fontSize: 16,
                  }}>☺</button>
                  <button style={{
                    width: 34, height: 34, borderRadius: 10, background: t.accent, color: '#fff',
                    border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  }}>↑</button>
                </div>
              </div>
            </div>
            {/* Members */}
            {showMembers && (
              <aside style={{
                flex: '0 0 220px', background: t.sidebar, borderLeft: `1px solid ${t.border}`,
                overflow: 'auto', padding: '14px 12px',
              }}>
                <div style={{ fontSize: 11, color: t.dim, letterSpacing: 0.6, textTransform: 'uppercase', fontWeight: 600, padding: '0 6px 8px' }}>
                  Online · {window.CHAT_DATA.members.filter(m => m.status === 'online').length}
                </div>
                {window.CHAT_DATA.members.filter(m => m.status === 'online').map(m => (
                  <MemberRow key={m.name} m={m} t={t} />
                ))}
                <div style={{ fontSize: 11, color: t.dim, letterSpacing: 0.6, textTransform: 'uppercase', fontWeight: 600, padding: '14px 6px 8px' }}>
                  Idle · {window.CHAT_DATA.members.filter(m => m.status !== 'online').length}
                </div>
                {window.CHAT_DATA.members.filter(m => m.status !== 'online').map(m => (
                  <MemberRow key={m.name} m={m} t={t} />
                ))}
              </aside>
            )}
          </div>
        </main>
      </div>
    </MnShell>
  );
}

function MemberRow({ m, t }) {
  return (
    <div style={{ padding: '5px 6px', display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
      <div style={{ position: 'relative', width: 24, height: 24 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 999,
          background: t.chip, color: t.fg2,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 600, fontSize: 11,
        }}>{m.name[0]}</div>
        <span style={{
          position: 'absolute', right: -1, bottom: -1, width: 8, height: 8, borderRadius: 999,
          background: m.status === 'online' ? t.online : m.status === 'idle' ? '#d4a14a' : t.dim2,
          border: `2px solid ${t.sidebar}`,
        }}></span>
      </div>
      <span style={{ color: m.name === 'you' ? t.accent : t.fg, fontWeight: m.name === 'you' ? 600 : 400 }}>{m.name}</span>
      {m.role && <span style={{
        fontSize: 10, color: t.dim, padding: '0 5px',
        background: t.chip, borderRadius: 4, fontFamily: MN_MONO,
      }}>{m.role}</span>}
    </div>
  );
}

// ───────── MOBILE ─────────
function ModernMobile({ theme, accent, onToggleTheme }) {
  const t = MN_THEMES[theme];
  const [screen, setScreen] = mnUseState('main');
  const [activeRoom, setActiveRoom] = mnUseState(window.CHAT_DATA.rooms[0]);

  if (screen === 'room') {
    const r = activeRoom;
    return (
      <MnShell theme={theme} accent={accent}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 14px', borderBottom: `1px solid ${t.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => setScreen('main')} style={{ background: 'transparent', border: 'none', color: t.fg, fontSize: 20, cursor: 'pointer', padding: 0 }}>←</button>
            <div style={{
              width: 30, height: 30, borderRadius: 8, background: t.accentSoft, color: t.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MN_MONO, fontWeight: 600,
            }}>#</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</div>
              <div style={{ fontSize: 11, color: t.dim }}>{r.members} peers · {r.id}</div>
            </div>
            <button style={{ background: 'transparent', border: 'none', color: t.dim, fontSize: 20, cursor: 'pointer' }}>⋯</button>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ textAlign: 'center', color: t.dim2, fontSize: 11, marginBottom: 4 }}>● End-to-end encrypted</div>
            {window.CHAT_DATA.messages.slice(0, 7).map(m => (
              <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.self ? 'flex-end' : 'flex-start' }}>
                {!m.self && <div style={{ fontSize: 11, color: t.dim, padding: '0 12px 2px' }}>{m.who}</div>}
                <div style={{
                  maxWidth: '80%', padding: '8px 12px', borderRadius: 16,
                  background: m.self ? t.accent : t.panel,
                  color: m.self ? '#fff' : t.fg,
                  border: m.self ? 'none' : `1px solid ${t.border}`,
                  fontSize: 13,
                }}>{m.text}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '10px 14px 14px', borderTop: `1px solid ${t.border}` }}>
            <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 999, padding: '4px 4px 4px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <input placeholder="Message…" style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: t.fg, fontFamily: MN_FONT, fontSize: 14, padding: '6px 0' }} />
              <button style={{ width: 30, height: 30, borderRadius: 999, background: t.accent, color: '#fff', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>↑</button>
            </div>
          </div>
        </div>
      </MnShell>
    );
  }

  return (
    <MnShell theme={theme} accent={accent}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <MnLogo t={t} size={18} />
          <div style={{ flex: 1 }}></div>
          <button onClick={onToggleTheme} style={{ background: 'transparent', border: 'none', color: t.dim, fontSize: 16, cursor: 'pointer' }}>
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button style={{
            width: 30, height: 30, borderRadius: 8, background: t.accent, color: '#fff', border: 'none',
            cursor: 'pointer', fontSize: 16,
          }}>+</button>
        </div>
        <div style={{ padding: '0 14px 10px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, background: t.panel,
            padding: '8px 12px', borderRadius: 10, border: `1px solid ${t.border}`,
          }}>
            <span style={{ color: t.dim }}>⌕</span>
            <input placeholder="Search rooms…" style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: t.fg, fontFamily: MN_FONT, fontSize: 13,
            }} />
          </div>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {window.CHAT_DATA.rooms.map(r => (
            <div key={r.id} onClick={() => { setActiveRoom(r); setScreen('room'); }} style={{
              padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12,
              borderBottom: `1px solid ${t.border}`, cursor: 'pointer',
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12, background: t.accentSoft, color: t.accent,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: MN_MONO, fontWeight: 600, flex: '0 0 42px',
              }}>{r.locked ? '🔒' : '#'}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</span>
                  <div style={{ flex: 1 }}></div>
                  <span style={{ fontSize: 11, color: t.dim2 }}>{r.last.t}</span>
                </div>
                <div style={{ fontSize: 11, color: t.dim2, fontFamily: MN_MONO, marginTop: 1 }}>{r.id} · {r.members} peers</div>
                <div style={{ fontSize: 13, color: t.dim, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r.last.who}: {r.last.text}
                </div>
              </div>
              {r.unread > 0 && (
                <span style={{
                  background: t.accent, color: '#fff', borderRadius: 999,
                  padding: '2px 8px', fontSize: 11, fontWeight: 600,
                }}>{r.unread}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </MnShell>
  );
}

// ───────── ENTRY ─────────
function ModernProto({ initialScreen = 'login', mobile = false, theme: initTheme = 'light', accent }) {
  const [screen, setScreen] = mnUseState(initialScreen);
  const [theme, setTheme] = mnUseState(initTheme);
  const [activeRoom, setActiveRoom] = mnUseState(window.CHAT_DATA.rooms[0]);
  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light');
  const props = { theme, accent, onToggleTheme: toggle };

  if (mobile) return <ModernMobile {...props} />;

  if (screen === 'login')  return <MnLogin {...props} onJoin={() => setScreen('main')} onCreate={() => setScreen('main')} />;
  if (screen === 'create') return <MnCreate {...props} onBack={() => setScreen('main')} onConfirm={() => setScreen('main')}
                                            onPickRoom={(r) => { setActiveRoom(r); setScreen('room'); }} onLogout={() => setScreen('login')} />;
  if (screen === 'main')   return <MnMain {...props} onOpenRoom={(r) => { setActiveRoom(r); setScreen('room'); }} onCreate={() => setScreen('create')} onLogout={() => setScreen('login')} />;
  if (screen === 'room')   return <MnRoom {...props} room={activeRoom} onBack={(r) => { if (r) setActiveRoom(r); else setScreen('main'); }}
                                          onCreate={() => setScreen('create')} onLogout={() => setScreen('login')} />;
  return null;
}

window.ModernProto = ModernProto;
