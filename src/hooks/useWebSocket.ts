import { useEffect, useRef, useCallback } from "react";
import { useSettingsStore } from "@/store/settingsStore";

export type WsStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

interface UseWebSocketOptions {
  onMessage?: (data: unknown) => void;
  onStatusChange?: (status: WsStatus) => void;
  autoConnect?: boolean;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { wsUrl, simulationMode } = useSettingsStore();
  const wsRef = useRef<WebSocket | null>(null);
  const statusRef = useRef<WsStatus>("idle");

  const connect = useCallback(() => {
    if (simulationMode || !wsUrl) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    options.onStatusChange?.("connecting");
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      statusRef.current = "connected";
      options.onStatusChange?.("connected");
    };

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        options.onMessage?.(data);
      } catch {
        // ignore non-JSON
      }
    };

    ws.onclose = () => {
      statusRef.current = "disconnected";
      options.onStatusChange?.("disconnected");
    };

    ws.onerror = () => {
      statusRef.current = "error";
      options.onStatusChange?.("error");
    };
  }, [wsUrl, simulationMode]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  useEffect(() => {
    if (options.autoConnect) connect();
    return () => disconnect();
  }, []);

  return { connect, disconnect, send, status: statusRef.current };
}
