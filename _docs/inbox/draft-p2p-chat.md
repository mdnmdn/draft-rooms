# P2P Distributed Chat — POC Specification

> Version 0.5 — May 2026  
> Status: Ready for implementation

---

## 1. Overview

A fully distributed, serverless chat application running entirely in the browser. No central backend. Peers discover each other by channel name via WebRTC, maintain a sparse mesh network, and converge on shared state using CRDT data structures. A persistent lobby layer provides channel discovery and management.

### 1.1 Target Scale

These constraints drive all topology and gossip parameter choices:

| Metric | Value |
|---|---|
| Typical room size | 1–10 peers |
| p70 peak room size | ~40 peers |
| Maximum designed room size | 50 peers |
| Concurrent channels per session | up to ~10 |
| Platform | browser-only (no Node.js peers in POC) |

### 1.2 POC Scope

| Concern | POC | Deferred |
|---|---|---|
| Namespace collision | ignored | app-id compound key |
| Room authentication | none | password via invite link |
| Message persistence | memory + IndexedDB | server node, 5-day TTL |
| User identity | anonymous (random peerId) | keypair-based, signed messages |
| Message ordering | HLC best-effort | strict sequence CRDT (RGA/Logoot) |
| Message deletion | logical (2P-Set tombstone) | physical compaction after quorum |
| Delete authorization | author only, client-enforced | cryptographic proof via keypair |
| Adaptive ping election | fully distributed | elected coordinator strategy |
| Signaling fallback | none (BitTorrent DHT only) | MQTT or Supabase fallback |

---

## 2. Transport Layer

### 2.1 Trystero (BitTorrent DHT backend)

All peer discovery and WebRTC signaling is handled by **Trystero** using the BitTorrent DHT backend. No signaling server is operated. No fallback is configured in the POC.

```typescript
import { joinRoom } from "trystero/torrent"

const room = joinRoom({ appId: "p2p-chat-poc" }, channelSlug)
```

The room key is the channel slug (see §7.1). Trystero provides:
- `onPeerJoin(peerId)` / `onPeerLeave(peerId)` — raw membership events
- `makeAction(type)` → `[send, onReceive]` — typed data channels over WebRTC

All application data (gossip messages, CRDT deltas, sync requests) flows over Trystero data channels, not the DHT. The DHT is used only for signaling/bootstrapping.

**Bootstrap / cold start:** when the first peer joins a channel, there are no other peers to connect to. Trystero's DHT handles this gracefully — the peer waits for others to join the same room key. The UI shows `"empty"` connection state (you are the seed). History is seeded from IndexedDB if available. No always-on introducer node is required in the POC.

### 2.2 Concurrent Room Instances

Each browser session maintains multiple Trystero instances simultaneously:

```
Session
├── __lobby__         always running, never closed (connection #0)
├── #channel-a        connected (user toggled on)
├── #channel-b        connected, running in background
└── (more channels)   up to ~10 concurrent instances
```

**Connect/Disconnect** (network) and **View** (UI rendering) are orthogonal. A user can be connected to `#engineering` receiving messages in the background while viewing `#design`.

### 2.3 Channel Switching Sequence

When the user navigates from one channel to another:

```
1. Persist current channel MessageLog to IndexedDB
2. Persist current channel passiveView to IndexedDB
3. Leave current channel (gracefulDisconnect, see §6.4)
4. joinRoom(newChannelSlug) via Trystero
5. Load MessageLog from IndexedDB (warm history)
6. Attempt warm-start connections from stored passiveView
7. Run history sync with first connected peer (§5.3)
8. Render channel view
```

Steps 3–4 can be parallelised: the old channel disconnect and new channel join can proceed concurrently.

---

## 3. CRDT Data Structures

CRDTs are the core of this architecture. Every piece of shared mutable state is modeled as a CRDT. This section defines each one precisely.

### 3.1 Hybrid Logical Clock (HLC)

All CRDTs use HLC timestamps instead of wall-clock time. HLC provides causally consistent ordering across nodes without coordination.

```typescript
type HLC = {
  physical: number    // ms since epoch (wall clock)
  logical: number     // counter, incremented on same-ms events
  peerId: string      // tiebreaker — makes every timestamp globally unique
}

// On send:
//   hlc.physical = max(Date.now(), hlc.physical)
//   if hlc.physical === prev: hlc.logical++
//   else: hlc.logical = 0
//
// On receive(remote: HLC):
//   hlc.physical = max(Date.now(), remote.physical)
//   if hlc.physical === remote.physical: hlc.logical = max(hlc.logical, remote.logical) + 1
//   else if hlc.physical === prev: hlc.logical++
//   else: hlc.logical = 0

function hlcCompare(a: HLC, b: HLC): number {
  if (a.physical !== b.physical) return a.physical - b.physical
  if (a.logical !== b.logical) return a.logical - b.logical
  return a.peerId.localeCompare(b.peerId)
}
```

The `peerId` tiebreaker ensures a **total order** — any two nodes with the same set of messages will render them in identical order.

---

### 3.2 OR-Set (Observed-Remove Set)

Used for: **membership lists**, **channel registry**.

An OR-Set supports concurrent add and remove without anomalies. Each element carries a unique tag so that a remove only cancels the specific add it observed — a re-add after remove works correctly.

```typescript
type ORSetEntry<T> = {
  value: T
  uniqueTag: string     // UUID generated at add time
  addedAt: HLC
}

type ORSet<T> = {
  added:   Map<string, ORSetEntry<T>>   // tag → entry
  removed: Set<string>                  // tags of removed entries
}

function orAdd<T>(set: ORSet<T>, value: T, hlc: HLC): ORSet<T> {
  const tag = crypto.randomUUID()
  set.added.set(tag, { value, uniqueTag: tag, addedAt: hlc })
  return set
}

function orRemove<T>(set: ORSet<T>, predicate: (v: T) => boolean): ORSet<T> {
  for (const [tag, entry] of set.added) {
    if (predicate(entry.value)) set.removed.add(tag)
  }
  return set
}

function orMerge<T>(local: ORSet<T>, remote: ORSet<T>): ORSet<T> {
  // Union of added sets, union of removed sets
  for (const [tag, entry] of remote.added) {
    if (!local.added.has(tag)) local.added.set(tag, entry)
  }
  for (const tag of remote.removed) local.removed.add(tag)
  return local
}

function orValues<T>(set: ORSet<T>): T[] {
  return [...set.added.values()]
    .filter(e => !set.removed.has(e.uniqueTag))
    .map(e => e.value)
}

// Delta: only entries changed since a given HLC
function orDelta<T>(set: ORSet<T>, since: HLC): Partial<ORSet<T>> {
  const added = new Map([...set.added].filter(([, e]) => hlcCompare(e.addedAt, since) > 0))
  return { added, removed: set.removed }  // removed is monotonic, always send full set
}
```

**Semantic note:** The `removed` set grows monotonically and is never pruned in the POC. Production would use a tombstone-compaction pass after all peers have acknowledged a removal.

---

### 3.3 Membership OR-Set

Used for: **per-channel peer list**.

The `Member` type used in `ORSet<Member>`:

```typescript
type Member = {
  peerId: string        // Trystero-assigned ephemeral ID
  joinedAt: HLC         // when this peer joined
  uniqueTag: string     // matches ORSetEntry.uniqueTag — for targeted removal
  displayName: string   // "Anonymous" in POC
}
```

**Lifecycle:**
- On `onPeerJoin(peerId)`: local node adds itself and sends the full OR-Set state to the new peer
- New peer merges received state, then broadcasts its own presence delta
- On `onPeerLeave` or failure: `orRemove` by peerId, gossip the delta
- Membership count drives tier selection (§4.2)

---

### 3.4 Message Log (Two-Phase Set with Tombstones)

Used for: **chat history per channel**.

The message log is a **2P-Set (Two-Phase Set)**: a grow-only add-set paired with a grow-only tombstone-set. This supports logical deletion while preserving all CRDT convergence guarantees.

**Core invariant: tombstones always win over adds.** A deleted message can never be restored, even if the original message is re-gossiped after the tombstone.

```typescript
type ChatMessage = {
  id: string            // "${peerId}:${counter}" — deterministic, globally unique
  peerId: string        // sender
  displayName: string   // "Anonymous" in POC
  content: string
  hlcTimestamp: HLC
  channelSlug: string
}

type MessageTombstone = {
  messageId: string
  deletedBy: string     // peerId — client-enforced author check in POC
  deletedAt: HLC
  reason?: "user"       // always "user" in POC; reserved: "moderation"
}

type MessageLog = {
  messages:   Map<string, ChatMessage>      // id → message  (add-set, monotonic)
  tombstones: Map<string, MessageTombstone> // id → tombstone (remove-set, monotonic)
}
```

```typescript
function logAdd(log: MessageLog, msg: ChatMessage): void {
  if (log.tombstones.has(msg.id)) return   // tombstone wins — never resurrect
  log.messages.set(msg.id, msg)            // idempotent: same id = same value
}

function logDelete(
  log: MessageLog,
  messageId: string,
  requestingPeerId: string,
  hlc: HLC
): MessageTombstone | null {
  const msg = log.messages.get(messageId)
  if (!msg) return null                              // unknown message, ignore
  if (msg.peerId !== requestingPeerId) return null   // author check (client-enforced only)

  const tombstone: MessageTombstone = {
    messageId,
    deletedBy: requestingPeerId,
    deletedAt: hlc,
    reason: "user"
  }
  log.tombstones.set(messageId, tombstone)
  return tombstone
}

function logMerge(local: MessageLog, remote: MessageLog): void {
  // Tombstones merged FIRST — ensures tombstone-wins on concurrent add+delete
  for (const [id, tombstone] of remote.tombstones) {
    if (!local.tombstones.has(id)) local.tombstones.set(id, tombstone)
  }
  // Then messages — tombstone check prevents resurrection
  for (const [id, msg] of remote.messages) {
    if (!local.messages.has(id) && !local.tombstones.has(id)) {
      local.messages.set(id, msg)
    }
  }
}

function logVisible(log: MessageLog): ChatMessage[] {
  return [...log.messages.values()]
    .filter(m => !log.tombstones.has(m.id))
    .sort((a, b) => hlcCompare(a.hlcTimestamp, b.hlcTimestamp))
}

function logAll(log: MessageLog): Array<ChatMessage & { deleted: boolean }> {
  // Full sorted log including tombstoned slots — used for UI rendering
  return [...log.messages.values()]
    .sort((a, b) => hlcCompare(a.hlcTimestamp, b.hlcTimestamp))
    .map(m => ({ ...m, deleted: log.tombstones.has(m.id) }))
}

// Delta sync: exchange both sets
function logDelta(
  log: MessageLog,
  remoteMessageIds: Set<string>,
  remoteTombstoneIds: Set<string>
) {
  return {
    messages:   [...log.messages.values()].filter(m => !remoteMessageIds.has(m.id)),
    tombstones: [...log.tombstones.values()].filter(t => !remoteTombstoneIds.has(t.messageId))
  }
}
```

**Merge order is load-bearing.** Tombstones must always be applied before messages in any merge. This prevents the race where a message arrives after its tombstone and gets incorrectly inserted.

**Authorization (POC limitation).** The `msg.peerId !== requestingPeerId` check in `logDelete` is client-side only — a malicious peer could forge a tombstone. Cryptographic enforcement requires the keypair identity layer (deferred).

**UI rendering.** Deleted messages render as an inline placeholder, preserving their position:

```
┌─────────────────────────────────────┐
│  Anonymous  10:42                   │
│  ╌╌╌ message deleted ╌╌╌           │  ← tombstoned, position preserved
├─────────────────────────────────────┤
│  Anonymous  10:43                   │
│  hey, still here                    │
└─────────────────────────────────────┘
```

**Display order** is always derived from `hlcCompare` — never insertion order. Late-arriving messages slot into the correct position in history.

---

### 3.5 Channel Registry (OR-Set of ChannelMetadata)

Used for: **lobby channel discovery**.

The channel registry is an OR-Set of `ChannelMetadata` records. It lives in the `__lobby__` room and is gossiped among all lobby peers.

```typescript
type ChannelMetadata = {
  slug: string              // network key, immutable, Trystero room id (see §7.1)
  title: string             // human-readable display name, 2–64 chars
  description?: string      // optional, max 120 chars
  createdAt: HLC
  createdBy: string         // peerId — ephemeral, for debugging
  color?: string            // optional hex accent color (#rrggbb)
}

type ChannelRegistry = ORSet<ChannelMetadata>

// Conflict resolution: same slug from two peers (partition scenario)
// → earlier createdAt HLC wins; later one shown with conflict badge in UI
function registryCanonical(registry: ChannelRegistry): ChannelMetadata[] {
  const bySlug = new Map<string, ChannelMetadata>()
  for (const meta of orValues(registry)) {
    const existing = bySlug.get(meta.slug)
    if (!existing || hlcCompare(meta.createdAt, existing.createdAt) < 0) {
      bySlug.set(meta.slug, meta)
    }
  }
  return [...bySlug.values()]
}
```

Metadata is carried in the first `ChannelPing` (§6.2) and cached by all lobby peers.

---

### 3.6 CRDT Interaction Map

```
__lobby__ room
  └── ChannelRegistry: ORSet<ChannelMetadata>
        gossiped via lobby gossip loop
        updated on channel create/delete

#channel room
  ├── Membership: ORSet<Member>
  │     gossiped on join / leave / failure detection
  │     count drives tier selection (§4.2)
  │
  └── MessageLog: 2P-Set<ChatMessage, MessageTombstone>
        add-set:       new messages gossiped immediately (ttl=5)
        tombstone-set: deletions gossiped immediately (ttl=5)
        both sets synced to new peers on connect (§5.3)
        tombstones always merged before messages
```

All CRDTs expose a `delta(since: HLC)` method — only changes since last sync are transmitted; full-state sync happens only on initial peer connection.

---

## 4. Topology Management

### 4.1 Active + Passive Views

Each node in a channel maintains two views:

```typescript
type TopologyState = {
  activeView:  Map<string, RTCPeerConnection>   // live WebRTC connections
  passiveView: Set<string>                       // known peerIds, no connection
}
```

All gossip, heartbeat, and sync traffic flows exclusively over `activeView` connections. The `passiveView` is the recovery pool.

### 4.2 Adaptive Tier Selection

Tier is determined by the current OR-Set membership count. This is the mechanism that handles the 1–10 typical / p70=40 room size distribution:

```
Tier      Members    Active Cap    Passive Cap    Gossip Mode
──────────────────────────────────────────────────────────────
Small     1–10       min(n-1, 4)   8              full-forward
Medium    11–30      6             20             full-forward
Large     31–50      8             30             fanout-3
```

In the Small tier, `active cap = min(n-1, 4)` means in a 3-person room every peer connects to every other — gossip becomes a simple broadcast, which is correct and optimal.

Tier transitions:
- **Upgrade:** immediate when membership count crosses upper threshold
- **Downgrade:** only after 60s below lower threshold (hysteresis — prevents thrashing during churn)

The gossip strategy is abstracted behind an interface, keeping the adaptive path open:

```typescript
interface GossipStrategy {
  peersToForwardTo(activePeers: string[], senderId: string): string[]
}

class FullForwardStrategy implements GossipStrategy {
  peersToForwardTo(activePeers, senderId) {
    return activePeers.filter(id => id !== senderId)
  }
}

class FanoutStrategy implements GossipStrategy {
  constructor(private k: number) {}
  peersToForwardTo(activePeers, senderId) {
    return shuffle(activePeers.filter(id => id !== senderId)).slice(0, this.k)
  }
}
```

### 4.3 View Maintenance

**On peer join** (`onPeerJoin`):
- If `activeView.size < cap` → add to active view, run history sync
- Else → add to passive view

**Periodic shuffle** (every 30s):
- Pick a random active peer
- Exchange 3 random passive view entries with each other
- Cross-pollinates knowledge of the wider peer graph

**Warm start:**
- On channel join, load `passiveView` from IndexedDB (`topology` store)
- Attempt connections to stored peers before waiting for DHT discovery

### 4.4 Failure Detection

Three-layer detection, in priority order:

```
1. WebRTC: oniceconnectionstatechange → "failed"         → immediate
2. WebRTC: oniceconnectionstatechange → "disconnected"   → 5s grace, then failed
3. Heartbeat: ping every 10s, 2 consecutive misses       → failed
```

**Recovery sequence:**

```typescript
async function onPeerFailed(peerId: string, state: ChannelState) {
  state.topology.activeView.delete(peerId)

  // Remove from membership CRDT, gossip the delta
  orRemove(state.membership, m => m.peerId === peerId)
  gossip({ type: "membership-delta", delta: orDelta(state.membership, lastSync) })

  // Promote from passive view — prefer longer-lived peers (more stable)
  const candidates = [...state.topology.passiveView]
    .filter(id => !state.topology.activeView.has(id))
    .sort(/* by joinedAt from OR-Set, ascending */)

  for (const candidate of candidates) {
    const success = await tryConnect(candidate)
    if (success) {
      state.topology.activeView.set(candidate, connection)
      state.topology.passiveView.delete(candidate)
      await runHistorySync(candidate, state.messageLog)  // §5.3
      break
    } else {
      state.topology.passiveView.delete(candidate)  // stale entry, discard
    }
  }
}
```

---

## 5. Gossip Protocol

### 5.1 Message Envelope

Every message transmitted over the network is wrapped in a gossip envelope:

```typescript
type GossipMessage = {
  id: string              // "${peerId}:${localCounter}" — dedup key
  type:
    | "chat"              // ChatMessage payload
    | "message-delete"    // MessageTombstone payload — gossiped immediately on delete
    | "membership-delta"  // ORSet<Member> delta
    | "registry-delta"    // ChannelRegistry delta (lobby only)
    | "channel-ping"      // lobby presence ping from channel peer
    | "heartbeat"         // keepalive ping
    | "sync-offer"        // history sync initiation (§5.3)
    | "sync-request"      // request specific messages + tombstones
    | "sync-response"     // deliver requested messages + tombstones
    | "topology-shuffle"  // passive view exchange
  payload: unknown
  ttl: number             // starts at 5, decremented per hop
  originPeerId: string
  originHLC: HLC
}
```

### 5.2 Receive Algorithm

```typescript
// LRUSet: fixed-capacity set that evicts the oldest entry on overflow
const seenMessages = new LRUSet<string>(1000)

function onReceive(msg: GossipMessage, fromPeerId: string) {
  // Deduplication
  if (seenMessages.has(msg.id)) return
  seenMessages.add(msg.id)

  // Update local HLC
  hlc.receive(msg.originHLC)

  // Deliver to application layer
  // For "message-delete": tombstone is applied to MessageLog before forwarding,
  // ensuring tombstone-wins even if the original "chat" arrives later via
  // a different gossip path.
  dispatch(msg)

  // Forward
  if (msg.ttl > 0) {
    const targets = gossipStrategy.peersToForwardTo([...activeView.keys()], fromPeerId)
    for (const peerId of targets) {
      send(peerId, { ...msg, ttl: msg.ttl - 1 })
    }
  }
}
```

### 5.3 New Joiner History Sync

Triggered when a new active connection is established (new peer or recovery reconnect). Reconciles both the message add-set and the tombstone set:

```
Initiator (new/reconnected peer)               Responder (existing peer)
──────────────────────────────────────────────────────────────────────────
send sync-offer {
  myMessageIds:   Set<string>,
  myTombstoneIds: Set<string>
}
                                               receive sync-offer
                                               diff both sets independently
                                               send sync-request {
                                                 missingMessageIds:   string[],
                                                 missingTombstoneIds: string[]
                                               }
receive sync-request
send sync-response {
  messages:   ChatMessage[],
  tombstones: MessageTombstone[]
}
                                               receive sync-response
                                               merge tombstones first, then messages
                                               (logMerge invariant preserved)
```

A new joiner receiving a tombstone for a message they have never seen stores it immediately. If the original message arrives later via gossip, `logAdd` rejects it — the tombstone-wins invariant holds across all arrival orderings.

---

## 6. Lobby

### 6.1 Lobby Room

The lobby is a Trystero room with a fixed reserved key:

```typescript
const LOBBY_KEY = "__lobby__"
const lobbyRoom = joinRoom({ appId: "p2p-chat-poc" }, LOBBY_KEY)
```

It runs for the entire session (connection #0) and is never closed. If no lobby peers are found, the user sees their local IndexedDB history and may create or join channels independently.

### 6.2 Channel Presence Pings

Every peer connected to a named channel sends a presence ping into `__lobby__` every 60 seconds. All peers send — fully distributed, no election (adaptive strategy deferred):

```typescript
type ChannelPing = {
  channelSlug: string
  channelMeta: ChannelMetadata   // full metadata on first ping, cached thereafter
  peerCount: number              // current OR-Set membership count
  hlcTimestamp: HLC
  senderPeerId: string
  strategy: "full"               // "elected" reserved for future
}
```

Ping deduplication: if two pings arrive for the same slug within a 60s window, keep the higher `peerCount` (more informative). A channel with no ping for **10 minutes** is considered stale and moves from ACTIVE → KNOWN in the lobby UI.

**Lobby ping strategy interface** (adaptive-ready):

```typescript
interface LobbyPingStrategy {
  shouldSendPing(myPeerId: string, activePeers: string[]): boolean
  intervalMs(): number
}

class FullyDistributedPingStrategy implements LobbyPingStrategy {
  shouldSendPing() { return true }
  intervalMs() { return 60_000 }
}

// Future — elect lexicographic-min peer to send on behalf of the room:
// class ElectedPingStrategy implements LobbyPingStrategy {
//   shouldSendPing(myPeerId, peers) {
//     return myPeerId === [...peers, myPeerId].sort()[0]
//   }
// }
```

### 6.3 Channel Connection States

```typescript
type ChannelConnectionState =
  | "disconnected"    // no Trystero instance, no network activity
  | "connecting"      // joinRoom called, awaiting first peer
  | "connected"       // ≥1 active peer, fully operational
  | "empty"           // joined, no peers found — you are the seed
  | "error"           // WebRTC failure, will retry
```

### 6.4 Multi-Channel Session Model

A user can be simultaneously **connected** to multiple channels while **viewing** only one:

- **Connect/Disconnect** — controls the Trystero room instance (network activity, gossip loop)
- **View** — controls which channel's MessageLog is rendered

This enables **unread message counts**: each background-connected channel increments its unread counter on every received `chat` gossip message. The counter resets when the user navigates to that channel's view.

```typescript
type ChannelSessionState = {
  slug: string
  connectionState: ChannelConnectionState
  unreadCount: number      // incremented on background "chat" messages
  lastReadHLC: HLC | null  // HLC of last message seen while channel was viewed
}
```

### 6.5 Graceful Disconnect

```typescript
async function gracefulDisconnect(channelSlug: string) {
  // 1. Announce departure via OR-Set remove + gossip
  orRemove(membership, m => m.peerId === localPeerId)
  gossip({ type: "membership-delta", delta: orDelta(membership, epoch) })

  // 2. Wait for propagation (best-effort, 1.5s max)
  await Promise.race([waitForGossipRound(), sleep(1500)])

  // 3. Stop all loops
  clearInterval(pingInterval)
  clearInterval(heartbeatInterval)
  clearInterval(shuffleInterval)

  // 4. Persist state to IndexedDB
  await persistMessages(channelSlug, messageLog)
  await persistTombstones(channelSlug, messageLog.tombstones)
  await persistTopology(channelSlug, passiveView)

  // 5. Close Trystero room
  trysteroRoom.leave()
  connectionState = "disconnected"
}
```

---

## 7. Channel Naming

### 7.1 Slug (Network Identity)

The slug is the Trystero room key. It is **immutable after creation**.

- Format: `/^[a-z0-9][a-z0-9\-]{0,47}$/`
- Max 48 characters
- Auto-derived from title on creation, user-editable before confirming

```typescript
function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
}
```

Examples:
```
"Design Team"      → "design-team"
"Backend Eng #2"   → "backend-eng-2"
"  My Channel!! "  → "my-channel"
```

### 7.2 Channel Metadata

The full channel identity record — slug + human-readable fields together. Defined once in §3.5, reproduced here for reference:

```typescript
type ChannelMetadata = {
  slug: string              // immutable network key
  title: string             // display name, 2–64 chars free text
  description?: string      // optional, max 120 chars
  createdAt: HLC
  createdBy: string         // ephemeral peerId, debugging only
  color?: string            // optional hex accent (#rrggbb)
}
```

The slug is the network identity; the title is human display. They travel together in `ChannelPing` and are cached in `ChannelRegistry` by every lobby peer.

---

## 8. Persistence (IndexedDB)

Four stores per browser origin:

### `channels`
```
key:       channelSlug
value:     ChannelMetadata & { lastJoined: HLC, lastSeen: number, messageCount: number }
retention: forever (metadata only, negligible size)
```

### `messages:{channelSlug}`
```
key:       messageId
value:     ChatMessage
cap:       1000 messages per channel
eviction:  when count > 1000, delete oldest 50 by hlcTimestamp in one transaction
note:      tombstoned messages MAY have content cleared in memory but record
           is kept for UI position preservation
```

### `tombstones:{channelSlug}`
```
key:       messageId
value:     MessageTombstone
cap:       none — tombstones are NEVER evicted
rationale: a tombstone must outlive its message record to prevent resurrection
           on re-sync from peers with older state
```

### `topology`
```
key:       channelSlug
value:     { passiveView: string[], savedAt: number }
retention: overwritten on every topology shuffle and on disconnect
purpose:   warm-start passive view on channel rejoin, reducing cold-start latency
```

---

## 9. Observability

The architecture exposes all internal state transitions through a single typed event bus. Visualization tooling consumes this bus without coupling to internal modules.

### 9.1 ObservabilityBus

```typescript
type ObservabilityEvent =
  // Network topology
  | { type: "peer-joined";            channelSlug: string; peerId: string; view: "active" | "passive" }
  | { type: "peer-left";              channelSlug: string; peerId: string; reason: "graceful" | "failure" | "timeout" }
  | { type: "peer-promoted";          channelSlug: string; peerId: string; from: "passive"; to: "active" }
  | { type: "topology-shuffle";       channelSlug: string; exchangedWith: string; newPassivePeers: string[] }
  | { type: "tier-change";            channelSlug: string; from: Tier; to: Tier; memberCount: number }

  // Gossip
  | { type: "gossip-sent";            channelSlug: string; msgId: string; msgType: GossipMessage["type"]; toPeers: string[] }
  | { type: "gossip-received";        channelSlug: string; msgId: string; msgType: GossipMessage["type"]; fromPeer: string; ttl: number }
  | { type: "gossip-dropped";         channelSlug: string; msgId: string; reason: "duplicate" | "ttl-expired" }
  | { type: "gossip-forwarded";       channelSlug: string; msgId: string; toPeers: string[]; ttl: number }

  // CRDT
  | { type: "crdt-merge";             channelSlug: string; crdtType: "membership" | "message-log" | "channel-registry"; deltaSize: number }
  | { type: "crdt-conflict";          channelSlug: string; crdtType: string; conflictingIds: string[] }

  // Deletion
  | { type: "message-deleted";        channelSlug: string; tombstone: MessageTombstone }
  | { type: "tombstone-received";     channelSlug: string; tombstone: MessageTombstone; wasKnown: boolean }
  // wasKnown: false = tombstone arrived for a message this peer never saw
  // useful for detecting gossip ordering anomalies in the visualization

  // Sync
  | { type: "sync-started";           channelSlug: string; withPeer: string }
  | { type: "sync-completed";         channelSlug: string; withPeer: string; messagesSynced: number; tombstonesSynced: number; durationMs: number }

  // Lobby
  | { type: "channel-ping-sent";      channelSlug: string; peerCount: number }
  | { type: "channel-ping-received";  channelSlug: string; fromPeer: string; peerCount: number }
  | { type: "registry-updated";       addedSlugs: string[]; removedSlugs: string[] }
  | { type: "channel-stale";          channelSlug: string }  // no ping for 10min

  // Lifecycle
  | { type: "connection-state-changed"; channelSlug: string; from: ChannelConnectionState; to: ChannelConnectionState }
  | { type: "unread-count-changed";     channelSlug: string; count: number }

class ObservabilityBus extends EventTarget {
  emit(event: ObservabilityEvent) {
    this.dispatchEvent(new CustomEvent(event.type, { detail: event }))
  }
  on(type: ObservabilityEvent["type"], handler: (e: ObservabilityEvent) => void) {
    this.addEventListener(type, (e: Event) => handler((e as CustomEvent).detail))
  }
}

export const obs = new ObservabilityBus()
```

### 9.2 Observable State Snapshot

Point-in-time full state for visualization initialization:

```typescript
type ObservabilitySnapshot = {
  timestamp: number
  localPeerId: string
  hlc: HLC
  channels: {
    [slug: string]: {
      connectionState: ChannelConnectionState
      tier: Tier
      memberCount: number
      activeView: string[]
      passiveView: string[]
      messageCount: number
      deletedCount: number
      unreadCount: number
      oldestMessage: HLC | null
      newestMessage: HLC | null
      gossipStats: {
        sent: number
        received: number
        dropped: number
        forwarded: number
      }
    }
  }
  lobby: {
    knownChannels: number
    activeChannels: number    // channels with peerCount > 0
    staleChannels: number     // last ping > 10min
    connectedPeers: number
  }
}

function getSnapshot(): ObservabilitySnapshot { /* ... */ }
```

### 9.3 Planned Visualizations

The bus events above are sufficient to power all of these without additional instrumentation:

- **Network graph** — nodes = peers, edges = active connections, animated gossip propagation per message
- **CRDT merge timeline** — per-channel delta sizes and merge latencies over time
- **Message delivery heatmap** — hop count distribution per message across the mesh
- **Topology health dashboard** — active/passive view sizes, failure + recovery events, tier transitions
- **Tombstone audit log** — deletion events with wasKnown flag for ordering anomaly detection

---

## 10. Lobby UI

### 10.1 Channel Card

Each channel appears as a card with independent connect/view controls:

```
┌──────────────────────────────────────────────┐
│  ● #design-team    "Design Team"   4 peers   │
│    Designs, specs, and reviews               │
│  [View]                        [Disconnect]  │
├──────────────────────────────────────────────┤
│  ◌ #backend-eng    "Backend Eng"  connecting │
│  [View]                           [Cancel]   │
├──────────────────────────────────────────────┤
│  ○ #random         "Random"     last 4m ago  │
│  [View]                           [Connect]  │
├──────────────────────────────────────────────┤
│  – #old-project    "Old Project"  local only │
│  [View]                           [Connect]  │
└──────────────────────────────────────────────┘
```

Unread badge shown on cards for connected-but-not-viewed channels:

```
│  ● #backend-eng    "Backend Eng"   2 peers  [3] │
```

### 10.2 Channel List Sections

```
ACTIVE        ●   peerCount > 0, live peers shown, ping < 10min
KNOWN         ○   last ping 0–10 min ago, channel quiet or empty
YOUR HISTORY  –   IndexedDB only, no lobby peer has mentioned it
```

Channels move ACTIVE → KNOWN when no ping is received for 10 minutes. No automatic removal — user explicitly deletes from history.

### 10.3 Create Channel Flow

```
1. User clicks [+ New Channel]
2. Modal:
   - Title (free text, 2–64 chars)           required
   - Slug (auto-derived, user-editable)       required, validated on change
   - Description (free text, max 120 chars)   optional
   - Accent color (color picker)              optional
3. Slug validation: /^[a-z0-9][a-z0-9\-]{0,47}$/
4. On confirm:
   a. Build ChannelMetadata with local HLC
   b. orAdd to ChannelRegistry, gossip registry-delta into __lobby__
   c. Persist to IndexedDB channels store
   d. joinRoom(slug) via Trystero
   e. Start channel ping loop (60s)
   f. Navigate to channel view (unread = 0)
```

---

## 11. Build Order

```
Phase 1 — Shell
  ├── Trystero integration + __lobby__ room
  ├── HLC implementation
  └── ObservabilityBus (wire first, emit from everything)

Phase 2 — Channel Lifecycle
  ├── ChannelMetadata + slug/title + slugify()
  ├── ChannelRegistry OR-Set + lobby gossip
  ├── Create channel flow (§10.3)
  └── Connect/Disconnect toggle + ChannelConnectionState

Phase 3 — Messaging
  ├── GossipMessage envelope + LRUSet deduplication
  ├── MessageLog 2P-Set (add + tombstone)
  ├── HLC-ordered display via logAll()
  └── Logical deletion (tombstone gossip + UI placeholder)

Phase 4 — Membership
  ├── Member type + ORSet<Member> per channel
  ├── Join/leave/failure OR-Set deltas
  └── Peer count in lobby cards + channel pings

Phase 5 — Topology
  ├── Active/passive view management
  ├── Adaptive tier selection + GossipStrategy interface
  ├── Failure detection (WebRTC events + heartbeat)
  ├── Passive view shuffle (30s)
  └── Warm-start from IndexedDB topology store

Phase 6 — Sync
  ├── New joiner sync-offer/request/response (messages + tombstones)
  └── Reconnect delta sync

Phase 7 — Persistence
  ├── IndexedDB: channels, messages:{slug}, tombstones:{slug}, topology
  ├── Message cap (1000 per channel, evict 50 oldest per transaction)
  └── Tombstone store (no eviction)

Phase 8 — Multi-Channel UX
  ├── Unread counts per channel
  ├── Channel switching sequence (§2.3)
  └── Background message receipt

Phase 9 — Observability Visualization
  ├── Network graph (topology + gossip events)
  ├── CRDT merge timeline
  ├── Message delivery heatmap
  └── Tombstone audit log
```

---

## 12. Key Design Invariants

These must hold at all times and guide debugging:

1. **Every CRDT merge is idempotent.** Applying the same delta twice produces the same state as applying it once.
2. **Message display order is deterministic.** Any two nodes with the same MessageLog produce identical rendering order.
3. **No coordinator exists.** No peer has special authority. Any peer can fail at any time without blocking others.
4. **The lobby never blocks.** Even with zero lobby peers, the UI renders local IndexedDB history and allows channel creation.
5. **Graceful disconnect always attempts OR-Set propagation.** Peers are never silently removed — a membership delta is always gossiped before closing, with a 1.5s best-effort timeout.
6. **ObservabilityBus is always wired.** Every state transition emits an event. No silent mutations.
7. **Tombstones always win over adds.** A deleted message can never be restored regardless of gossip arrival order. Tombstones are always merged before messages.
8. **Tombstones are never evicted.** The tombstone store has no cap. A tombstone must outlive its message record to prevent resurrection from peers with older state.
9. **Connect and View are independent.** Being connected to a channel does not require viewing it. Being disconnected does not destroy local history.
10. **Slugs are immutable.** A channel's network identity never changes after creation. The title and description may change (future); the slug never does.
