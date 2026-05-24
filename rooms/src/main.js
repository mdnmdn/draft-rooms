import mqtt from "https://esm.sh/mqtt@5";
import * as Y from "https://esm.sh/yjs@13";

const config = window.RUNTIME_CONFIG;
if (!config) {
  throw new Error("RUNTIME_CONFIG is missing. Ensure config.js is loaded first.");
}

const configNode = document.getElementById("runtime-config");
const statusNode = document.getElementById("transport-status");

const setStatus = (text, tone = "warn") => {
  statusNode.textContent = text;
  statusNode.classList.remove("ok", "warn", "err");
  statusNode.classList.add(tone);
};

configNode.textContent = JSON.stringify(config, null, 2);

// Minimal CRDT state seed. Later this should be replicated via provider/transport.
const doc = new Y.Doc();
const roomMap = doc.getMap("room:general");
roomMap.set("boot_ts", new Date().toISOString());

setStatus("CRDT initialized. MQTT probe pending...", "warn");

try {
  const client = mqtt.connect(config.signaling.mqttOverWsUrl, {
    connectTimeout: 1000,
    reconnectPeriod: 0
  });

  client.on("connect", () => {
    setStatus("MQTT over WebSocket reachable.", "ok");
    client.end(true);
  });

  client.on("error", () => {
    setStatus("MQTT probe failed (expected until broker/ws bridge is enabled).", "err");
    client.end(true);
  });
} catch (_err) {
  setStatus("MQTT probe not available in this environment.", "err");
}
