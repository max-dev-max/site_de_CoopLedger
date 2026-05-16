import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { subscribe } from "./stompClient";

type Handler = (payload: unknown) => void;

/**
 * Souscrit à un topic STOMP. Invalide les queries TanStack listées
 * et appelle un handler optionnel pour gérer le payload (toast, etc.).
 */
export function useWsSubscribe(topic: string, opts: {
  invalidateKeys?: readonly string[][];
  onMessage?: Handler;
  enabled?: boolean;
} = {}) {
  const qc = useQueryClient();
  const { invalidateKeys = [], onMessage, enabled = true } = opts;

  useEffect(() => {
    if (!enabled) return;
    const unsub = subscribe(topic, (msg) => {
      let payload: unknown = msg.body;
      try {
        payload = JSON.parse(msg.body);
      } catch {
        // not JSON
      }
      invalidateKeys.forEach((key) => qc.invalidateQueries({ queryKey: key }));
      onMessage?.(payload);
    });
    return unsub;
  }, [topic, enabled, qc, invalidateKeys, onMessage]);
}
