/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ConnectionState {
  bluetoothConnected: boolean;
  usbConnected: boolean;
  paired: boolean;
  handshakeCompleted: boolean;
  connectionMode: 'bluetooth' | 'usb';
  baudRate: number;
}

export interface PermissionGrants {
  music: boolean;
  messages: boolean;
  callLogs: boolean;
  phone: boolean;
  location: boolean;
}

export type NotificationType = 'sms' | 'call' | 'app';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  sender: string;
  body: string;
  timestamp: string;
  answered?: boolean;
}

export type MusicSource = 'spotify' | 'ytmusic' | 'device';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  artworkUrl: string;
  source: MusicSource;
}

export interface VideoItem {
  id: string;
  title: string;
  channel: string;
  views: string;
  duration: string;
  thumbnailUrl: string;
  videoUrl: string;
}

export type CallType = 'incoming' | 'outgoing' | 'missed';

export interface CallLog {
  id: string;
  name: string;
  phone: string;
  type: CallType;
  timestamp: string;
}

export interface ChatMessage {
  text: string;
  sender: 'me' | 'them';
  time: string;
}

export interface MessageThread {
  id: string;
  contactName: string;
  phone: string;
  chats: ChatMessage[];
  unread: boolean;
}

export interface RouteState {
  isNavigating: boolean;
  destination: string;
  eta: string;
  remainingTime: string;
  distance: string;
  currentTurn: string;
  speedLimit: number;
  speed: number;
  routes: string[];
}
