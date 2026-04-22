import { Server } from 'socket.io';
import { createServer } from 'http';

// This will be initialized by the main server
let io: Server | null = null;

export function initializeWebSocket(httpServer: any) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('[WebSocket] Client connected:', socket.id);

    socket.on('disconnect', () => {
      console.log('[WebSocket] Client disconnected:', socket.id);
    });

    socket.on('subscribe-mission', (missionId: string) => {
      socket.join(`mission-${missionId}`);
      console.log('[WebSocket] Client subscribed to mission:', missionId);
    });

    socket.on('unsubscribe-mission', (missionId: string) => {
      socket.leave(`mission-${missionId}`);
      console.log('[WebSocket] Client unsubscribed from mission:', missionId);
    });
  });

  return io;
}

export function getWebSocketServer(): Server | null {
  return io;
}

export function emitMissionUpdate(missionId: string, event: string, data: any) {
  if (io) {
    io.to(`mission-${missionId}`).emit(event, data);
  }
}

export function emitAgentLog(missionId: string, log: {
  agent: string;
  message: string;
  timestamp: number;
}) {
  emitMissionUpdate(missionId, 'agent-log', log);
}

export function emitDeploymentUpdate(missionId: string, deployment: {
  status: string;
  progress: number;
  url?: string;
}) {
  emitMissionUpdate(missionId, 'deployment-update', deployment);
}

export function emitTransactionUpdate(missionId: string, transaction: {
  hash: string;
  from: string;
  to: string;
  amount: number;
  status: string;
}) {
  emitMissionUpdate(missionId, 'transaction-update', transaction);
}
