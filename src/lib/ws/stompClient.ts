import { Client, type IFrame, type IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { getAccessToken } from "@/lib/api";

const WS_URL = import.meta.env.VITE_WS_URL ?? "/ws";

let client: Client | null = null;
let connected = false;
const subscriptions = new Map<string, Set<(msg: IMessage) => void>>();
const statusListeners = new Set<(status: WsStatus) => void>();

export type WsStatus = "disconnected" | "connecting" | "connected" | "error";
let currentStatus: WsStatus = "disconnected";

export function getWsStatus(): WsStatus {
  return currentStatus;
}

export function onWsStatus(listener: (s: WsStatus) => void): () => void {
  statusListeners.add(listener);
  listener(currentStatus);
  return () => statusListeners.delete(listener);
}

function setStatus(s: WsStatus) {
  currentStatus = s;
  statusListeners.forEach((l) => l(s));
}

function buildClient(): Client {
  const c = new Client({
    webSocketFactory: () => new SockJS(WS_URL.replace(/^\//, "/")),
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      connected = true;
      setStatus("connected");
      subscriptions.forEach((handlers, topic) => {
        client!.subscribe(topic, (msg) => handlers.forEach((h) => h(msg)));
      });
    },
    onWebSocketClose: () => {
      connected = false;
      setStatus("disconnected");
    },
    onStompError: (frame: IFrame) => {
      console.error("STOMP error", frame);
      setStatus("error");
    },
  });
  c.beforeConnect = () => {
    const token = getAccessToken();
    c.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
  };
  return c;
}

export function connectWs(): void {
  if (client && (client.active || client.connected)) return;
  client = buildClient();
  setStatus("connecting");
  client.activate();
}

export function disconnectWs(): void {
  if (client) {
    client.deactivate();
    client = null;
  }
  subscriptions.clear();
  connected = false;
  setStatus("disconnected");
}

export function subscribe(topic: string, handler: (msg: IMessage) => void): () => void {
  let handlers = subscriptions.get(topic);
  if (!handlers) {
    handlers = new Set();
    subscriptions.set(topic, handlers);
    if (connected && client) {
      client.subscribe(topic, (msg) => handlers!.forEach((h) => h(msg)));
    }
  }
  handlers.add(handler);
  return () => {
    handlers!.delete(handler);
    if (handlers!.size === 0) {
      subscriptions.delete(topic);
    }
  };
}
