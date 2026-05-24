# AGENTS.md

## Project Goal
Build a **peer-to-peer mesh room chat platform** inspired by Slack-style rooms/channels, with **minimal backend dependency**.

The core system must allow clients to:
- discover and connect to peers,
- exchange room events/messages,
- converge on the same conversation state,
- tolerate intermittent connectivity,
- continue functioning when central services are unavailable.

## Core Technical Direction
The system uses **distributed CRDT techniques** to maintain shared chat state across peers.

Key properties:
- Eventual consistency across clients.
- Conflict-free merges for messages, edits, reactions, membership metadata, and room state.
- Offline-first replication and later reconciliation.
- Deterministic state reconstruction from replicated operations.

## Architecture Constraints
1. Prefer **industry-standard protocols** over custom transport when practical.
2. Keep any server role as thin and replaceable as possible.
3. Treat backend components as optional support infrastructure, not as authoritative data owners.

## Preferred Connectivity/Coordination Standards
Use and combine these where appropriate:
- **WebRTC**: primary peer-to-peer data transport.
- **MQTT over WebSocket**: lightweight relay/signaling/pub-sub when direct connectivity needs support.
- **WebSocket to server**: fallback signaling and bootstrap.
- **IPFS**: optional content addressing/distribution for history snapshots or attachments.
- **BitTorrent signaling endpoints**: optional decentralized peer discovery/signaling path.

No single mechanism should become a hard central dependency if alternatives are available.

## Repository Scope
### 1) Client (primary product)
- **Vanilla JavaScript** only for now.
- Standalone-first design (minimal framework/runtime lock-in).
- Runs directly in browser environments.
- Implements CRDT-backed room state and peer replication logic.

### 2) Experimental support tool (secondary)
- **Rust** service using **Axum**.
- Purpose: optional experimental support (e.g., signaling, bootstrap, diagnostics, relay, test harness), only when needed.
- Must remain non-authoritative for chat truth; clients and CRDT log remain the source of truth.

## Non-Goals (current phase)
- Full centralized Slack clone backend.
- Tight coupling to one cloud provider.
- Mandatory user data persistence on server.

## Engineering Principles
- **Offline-first**: local operations should work before network reconciliation.
- **Protocol agility**: transport/discovery modules should be swappable.
- **Resilience**: partial network failures should degrade gracefully.
- **Observability**: capture replication/merge/connectivity diagnostics for debugging distributed behavior.
- **Security baseline**: encrypted transport, identity/auth primitives, replay/spam mitigation paths.

## Agent Working Rules
When implementing features in this repo:
1. Preserve the decentralized-first architecture.
2. Prefer CRDT operation logs and deterministic merges over central coordination.
3. Avoid introducing backend requirements unless explicitly justified.
4. If backend support is added, keep it optional and narrowly scoped.
5. Document protocol choices and failure modes in `_docs/`.
6. Keep browser client dependencies light; prioritize portable standards.

## Definition of Progress
A change is aligned with project goals if it improves one or more of:
- peer discovery without hard central dependency,
- robust p2p message replication,
- CRDT convergence correctness,
- offline/online reconciliation,
- room UX under unstable networking,
- interoperability via standard protocols.
