# P2P Distributed Chat — POC Specification (MQTT/WSS Signaling + WebRTC Mesh)

> Version 0.6 — May 2026  
> Status: Ready for implementation

---

## 1. Overview

A distributed browser chat application with minimal backend dependency.  
Peers use signaling over **MQTT** and **WSS** to discover/connect, then exchange application data over **WebRTC data channels**. Shared state converges through CRDTs. A persistent lobby layer provides channel discovery and management.

### 1.1 Target Scale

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
| Signaling fallback | MQTT + WSS | extra fallback transports |

---

## 2. Transport Layer

### 2.1 Signaling Model (No Trystero)

This specification does **not** include Trystero as a dependency.

Signaling is performed via:
- **MQTT over WebSocket** topics (primary bootstrap/event bus), and
- **WSS signaling endpoint** (fallback or parallel path).

After signaling, peers establish **WebRTC data channels**.  
All CRDT/gossip/sync traffic uses WebRTC channels, not signaling transport.

### 2.2 Signaling Channels

Each chat channel uses namespaced signaling subjects:
- `rooms/<slug>/announce`
- `rooms/<slug>/offer/<targetPeerId>`
- `rooms/<slug>/answer/<targetPeerId>`
- `rooms/<slug>/ice/<targetPeerId>`

Equivalent WSS message envelope:

```typescript
type SignalMessage = {
  channelSlug: string
  fromPeerId: string
  toPeerId?: string
  type: "announce" | "offer" | "answer" | "ice" | "bye"
  payload: unknown
  sentAt: number
}
```

### 2.3 Concurrent Room Instances

Each browser session maintains multiple channel instances:

```
Session
├── __lobby__         always running, never closed (connection #0)
├── #channel-a        connected (user toggled on)
├── #channel-b        connected, running in background
└── (more channels)   up to ~10 concurrent instances
```

Connect/Disconnect (network) and View (UI rendering) are orthogonal.

### 2.4 Channel Switching Sequence

```
1. Persist current channel MessageLog to IndexedDB
2. Persist current channel passiveView to IndexedDB
3. Graceful disconnect from current channel
4. Join signaling topics/stream for new channel slug
5. Load MessageLog from IndexedDB (warm history)
6. Attempt warm-start connections from stored passiveView
7. Run history sync with first connected peer
8. Render channel view
```

---

## 3. CRDT Data Structures

All CRDT ideas from the draft are preserved.

### 3.1 Hybrid Logical Clock (HLC)

Use HLC for global deterministic ordering.

```typescript
type HLC = {
  physical: number
  logical: number
  peerId: string
}
```

Sort order is total: `physical`, then `logical`, then `peerId`.

### 3.2 OR-Set

Used for membership and channel registry.

```typescript
type ORSetEntry<T> = { value: T; uniqueTag: string; addedAt: HLC }
type ORSet<T> = { added: Map<string, ORSetEntry<T>>; removed: Set<string> }
```

Tombstones in `removed` are monotonic in POC.

### 3.3 Membership OR-Set

```typescript
type Member = {
  peerId: string
  joinedAt: HLC
  uniqueTag: string
  displayName: string
}
```

Lifecycle:
- On peer connection: merge/send membership deltas.
- On leave/failure: OR-remove by `peerId`, gossip delta.

### 3.4 Message Log (2P-Set + Tombstones)

```typescript
type ChatMessage = {
  id: string
  peerId: string
  displayName: string
  content: string
  hlcTimestamp: HLC
  channelSlug: string
}

type MessageTombstone = {
  messageId: string
  deletedBy: string
  deletedAt: HLC
  reason?: "user"
}

type MessageLog = {
  messages: Map<string, ChatMessage>
  tombstones: Map<string, MessageTombstone>
}
```

Invariant:
- Tombstones always win.
- Merge order must apply tombstones before messages.

### 3.5 Channel Registry (OR-Set<ChannelMetadata>)

Lives in `__lobby__` and is replicated among lobby peers.

```typescript
type ChannelMetadata = {
  slug: string
  title: string
  description?: string
  createdAt: HLC
  createdBy: string
  color?: string
}
```

Conflict on same slug: earlier `createdAt` HLC is canonical.

### 3.6 CRDT Interaction Map

```
__lobby__ room
  └── ChannelRegistry: ORSet<ChannelMetadata>

#channel room
  ├── Membership: ORSet<Member>
  └── MessageLog: 2P-Set<ChatMessage, MessageTombstone>
```

---

## 4. Topology Management

### 4.1 Active + Passive Views

```typescript
type TopologyState = {
  activeView: Map<string, RTCPeerConnection>
  passiveView: Set<string>
}
```

### 4.2 Adaptive Tier Selection

| Tier | Members | Active Cap | Passive Cap | Gossip Mode |
|---|---:|---:|---:|---|
| Small | 1–10 | min(n-1, 4) | 8 | full-forward |
| Medium | 11–30 | 6 | 20 | full-forward |
| Large | 31–50 | 8 | 30 | fanout-3 |

Upgrade immediately; downgrade after 60s hysteresis.

### 4.3 View Maintenance

- New peer: promote to active when under cap, otherwise passive.
- Shuffle passive hints every 30s.
- Warm-start from IndexedDB topology cache.

### 4.4 Failure Detection

1. WebRTC `failed` => immediate removal
2. WebRTC `disconnected` => 5s grace
3. Heartbeat miss (2 consecutive @10s interval) => failure

Recover by promoting passive candidates and running history sync.

---

## 5. Gossip Protocol

### 5.1 Gossip Envelope

```typescript
type GossipMessage = {
  id: string
  type:
    | "chat"
    | "message-delete"
    | "membership-delta"
    | "registry-delta"
    | "channel-ping"
    | "heartbeat"
    | "sync-offer"
    | "sync-request"
    | "sync-response"
    | "topology-shuffle"
  payload: unknown
  ttl: number
  originPeerId: string
  originHLC: HLC
}
```

### 5.2 Receive Algorithm

- LRU dedup by `msg.id`
- merge/dispatch
- forward according to strategy while `ttl > 0`

### 5.3 New Joiner History Sync

Same logic as draft:
- exchange message/tombstone ID sets,
- request only missing pieces,
- apply tombstones before messages.

---

## 6. Lobby

### 6.1 Lobby Room

`__lobby__` remains a reserved logical room, but signaling/bootstrap is done via MQTT/WSS subjects/stream instead of Trystero join.

### 6.2 Channel Presence Pings

Every connected channel peer emits `channel-ping` to lobby every 60s.  
Dedup window: 60s, keep higher `peerCount`.  
Stale threshold: 10 minutes.

### 6.3 Channel Connection States

```typescript
type ChannelConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "empty"
  | "error"
```

### 6.4 Multi-Channel Session Model

Unchanged from draft:
- connected channels continue background replication,
- unread counts increment in non-viewed connected channels.

### 6.5 Graceful Disconnect

- OR-remove local membership and gossip delta.
- stop ping/heartbeat/shuffle loops.
- persist message/tombstone/topology state.
- close WebRTC peers and unsubscribe from MQTT/WSS channel subjects.

---

## 7. Channel Naming

Slug model unchanged.

- Regex: `/^[a-z0-9][a-z0-9\-]{0,47}$/`
- Max 48 chars
- Immutable network key

`ChannelMetadata` remains as defined above.

---

## 8. Persistence (IndexedDB)

Stores preserved from draft:
- `channels`
- `messages:{channelSlug}` (cap 1000)
- `tombstones:{channelSlug}` (never evict in POC)
- `topology`

---

## 9. Observability

ObservabilityBus and snapshot ideas are preserved.

Add signaling-focused events:
- `signal-announced`
- `signal-offer-sent`
- `signal-answer-received`
- `signal-ice-received`
- `signal-path-selected` (`mqtt` | `wss`)

All existing topology/gossip/crdt/deletion/sync/lifecycle events stay valid.

---

## 10. Lobby UI

Card model, ACTIVE/KNOWN/HISTORY sections, unread badges, and create-channel flow are preserved.

Implementation update in create flow:
- step `joinRoom(slug)` becomes `subscribe/attach signaling for slug` then `establish WebRTC peers`.

---

## 11. Build Order

```
Phase 1 — Shell
  ├── MQTT + WSS signaling client
  ├── WebRTC peer manager
  ├── HLC implementation
  └── ObservabilityBus wiring

Phase 2 — Channel Lifecycle
  ├── ChannelMetadata + slug/title + slugify()
  ├── ChannelRegistry OR-Set + lobby gossip
  ├── Create channel flow
  └── Connect/Disconnect toggle + ChannelConnectionState

Phase 3 — Messaging
  ├── Gossip envelope + dedup LRU
  ├── MessageLog 2P-Set (add + tombstone)
  ├── HLC-ordered display
  └── Logical deletion placeholder UI

Phase 4 — Membership
  ├── ORSet<Member> per channel
  ├── Join/leave/failure deltas
  └── Peer count and channel ping updates

Phase 5 — Topology
  ├── Active/passive view management
  ├── Adaptive tier selection + strategy interface
  ├── Failure detection (WebRTC + heartbeat)
  ├── Passive view shuffle
  └── Warm-start from IndexedDB

Phase 6 — Sync
  ├── sync-offer/request/response flows
  ├── message + tombstone set reconciliation
  └── reconnection validation tests

Phase 7 — Hardening
  ├── load/churn simulation up to 50 peers
  ├── stale peer cleanup and retry backoff
  └── metrics review + parameter tuning
```

---

## 12. Explicit Dependency Decision

- Excluded: **Trystero**.
- Included for signaling/bootstrap: **MQTT over WebSocket** and **WSS signaling**.
- Included for peer communication/replication: **WebRTC data channels**.

This keeps the architecture aligned with industrial standards while preserving the original CRDT-first distributed design.
