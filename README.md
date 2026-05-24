# rooms

P2P mesh room chat experiment with CRDT-based convergence and minimal backend dependency.

## Structure

- `rooms/`: vanilla JS client, no build step, CDN-imported libs.
- `rooms-be/`: Rust (Axum) optional support tool for static serving + experimental helper services.

## Frontend (no build)

Serve `rooms/` directly with any static server.

Example with just:

```bash
just frontend-serve
```

## Rust support tool

Runs an Axum server on `http://127.0.0.1:4000` and serves `rooms/`.

```bash
just backend-run
```

APIs:
- `GET /api/health`
- `GET /api/runtime`

Optional local helpers (best effort):
- MQTT broker: attempts `rumqttd -b 127.0.0.1:1883`
- TURN server (turn-rs): attempts `turn-server --bind 0.0.0.0:3478 --realm rooms.local --user rooms:rooms-dev-password`
  - fallback command name: `turn-rs`

If binaries are not installed, the service continues running and logs warnings.

## Commands

- `just frontend-serve`
- `just backend-run`
- `just backend-check`
- `just backend-fmt`
- `just backend-test`
