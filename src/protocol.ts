import type { Bid } from './types.js';

export type GameStatus = 'waiting' | 'playing' | 'finished';

export interface Account {
  readonly id: number;
  readonly username: string;
}

export interface Ticket {
  readonly user: Account | null;
  readonly expiresAt: number;
}

export interface Reveal {
  readonly bid: Bid;
  readonly bidder: number;
  readonly challenger: number;
  readonly count: number;
  readonly loser: number;
  readonly dice: readonly (readonly number[])[];
}

export interface LiarsDiceGame {
  readonly id: number;
  readonly status: GameStatus;
  readonly players: readonly Account[];
  readonly winner: number | null;
  readonly reveals: readonly Reveal[];
}

export interface RoomPlayer extends Account {
  readonly connected: boolean;
  readonly diceCount: number;
  readonly dice: readonly number[] | null;
}

export interface RoomState {
  readonly gameId: number;
  readonly status: GameStatus;
  readonly players: readonly RoomPlayer[];
  readonly seat: number | null;
  readonly turn: number | null;
  readonly bid: (Bid & { readonly bidder: number }) | null;
  readonly reveals: readonly Reveal[];
  readonly winner: number | null;
  readonly spectators: number;
}

export const RECONNECT_SECONDS = 30;

export const MAX_CHAT_LENGTH = 500;

export interface ChatMessage {
  readonly id: number;
  readonly username: string;
  readonly text: string;
  readonly createdAt: string;
}

type NoPayload = Record<string, never>;

export type ClientMessage =
  | { type: 'auth'; payload: { ticket: string } }
  | { type: 'join'; payload: { gameId: number } }
  | { type: 'start'; payload: NoPayload }
  | { type: 'bid'; payload: Bid }
  | { type: 'challenge'; payload: NoPayload }
  | { type: 'joinChat'; payload: NoPayload }
  | { type: 'chat'; payload: { text: string } }
  | { type: 'ping'; payload: NoPayload };

export type ServerMessage =
  | { type: 'room'; payload: RoomState }
  | { type: 'chatHistory'; payload: { messages: readonly ChatMessage[] } }
  | { type: 'chat'; payload: ChatMessage }
  | { type: 'error'; payload: { message: string } };
