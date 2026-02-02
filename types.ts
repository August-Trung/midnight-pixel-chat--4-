
export type Gender = 'male' | 'female' | 'other';
export type Mood = 'chill' | 'gaming' | 'sad' | 'deep';
export type Avatar = 'cat' | 'robot' | 'ghost' | 'alien' | 'human';
export type PropType = 'coffee' | 'smoke' | 'clink';

export const MOOD_DATA: Record<Mood, { label: string; icon: string }> = {
  chill: { label: 'CHILL', icon: '☕' },
  gaming: { label: 'GAMING', icon: '🎮' },
  sad: { label: 'SAD', icon: '🌙' },
  deep: { label: 'DEEP', icon: '💬' }
};

export const AVATAR_ICONS: Record<Avatar, string> = {
  cat: '🐱',
  robot: '🤖',
  ghost: '👻',
  alien: '👽',
  human: '🧑‍🚀'
};

export const ALIASES = [
  'Midnight Rider', 'Neon Dreamer', 'Star Gazer', 'Moon Walker', 
  'Silent Echo', 'Dark Knight', 'City Ghost', 'Blue Jazz', 
  'Retro Soul', 'Rain Dancer', 'Velvet Owl', 'Pixel Heart'
];

export interface Message {
  id: string;
  sender: 'me' | 'stranger' | 'system';
  senderAlias?: string;
  text?: string;
  image?: string;
  isNudge?: boolean;
  prop?: PropType;
  timestamp: number;
}

export enum AppState {
  CLOSED = 'CLOSED',
  LOBBY = 'LOBBY',
  MATCHING = 'MATCHING',
  CHATTING = 'CHATTING'
}

export interface PeerMessage {
  type: 'chat' | 'typing' | 'image' | 'nudge' | 'handshake' | 'prop' | 'vibe_sync';
  content?: string;
  isTyping?: boolean;
  avatar?: Avatar;
  alias?: string;
  prop?: PropType;
  vibe?: 'lofi' | 'off';
}
