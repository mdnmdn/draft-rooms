(function bootstrapConfig(global) {
  global.RUNTIME_CONFIG = {
    appName: "rooms",
    env: "local",
    signaling: {
      websocketUrl: "ws://127.0.0.1:4000/ws",
      mqttOverWsUrl: "ws://127.0.0.1:8083/mqtt"
    },
    p2p: {
      roomDefault: "general",
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        {
          urls: "turn:127.0.0.1:3478",
          username: "rooms",
          credential: "rooms-dev-password"
        }
      ]
    },
    features: {
      webrtc: true,
      mqtt: true,
      crdt: true,
      turn: true
    }
  };
})(window);
