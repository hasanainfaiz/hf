/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  Bell, 
  MessageSquare, 
  PhoneCall, 
  Volume2, 
  X, 
  CornerUpRight, 
  Check,
  Disc
} from 'lucide-react';
import { NotificationItem, PermissionGrants } from '../../types';

interface NotificationsOverlayProps {
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  onOpenAppTab: (appKey: 'google-maps' | 'waze' | 'baidu-map' | 'spotify' | 'ytmusic' | 'device-music' | 'phone-dial' | 'phone-messages' | 'settings') => void;
  addLog: (msg: string) => void;
  permissions: PermissionGrants;
}

export default function NotificationsOverlay({
  notifications,
  setNotifications,
  onOpenAppTab,
  addLog,
  permissions
}: NotificationsOverlayProps) {
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

  // Auto-dismiss standard alerts after 7 seconds
  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        // Only dismiss if not playing voice
        if (!activeSpeech) {
          dismissNotification(notifications[0].id);
        }
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [notifications, activeSpeech]);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const speakNotification = (notif: NotificationItem) => {
    if ('speechSynthesis' in window) {
      // Stop old voice
      window.speechSynthesis.cancel();
      
      const speechText = `Incoming message from ${notif.sender}. They said: ${notif.body}`;
      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setActiveSpeech(notif.id);
        addLog(`Speech System: Reading notification from ${notif.sender} aloud...`);
      };

      utterance.onend = () => {
        setActiveSpeech(null);
        addLog(`Speech System: Finished reading text message.`);
      };

      utterance.onerror = () => {
        setActiveSpeech(null);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      addLog(`Speech System: Fallback simulated read: "Text from ${notif.sender} - ${notif.body}"`);
      setActiveSpeech(notif.id);
      setTimeout(() => setActiveSpeech(null), 3000);
    }
  };

  const triggerQuickReply = (notif: NotificationItem) => {
    // Open message thread in Phone Screen!
    if (notif.type === 'sms') {
      onOpenAppTab('phone-messages');
    } else if (notif.type === 'call') {
      onOpenAppTab('phone-dial');
    }
    dismissNotification(notif.id);
    addLog(`Notification Center: Redirecting launcher context to handle alarm event from "${notif.sender}".`);
  };

  const activeNotif = notifications[0];

  if (!activeNotif) return null;

  // Render notification overlay in small window
  return (
    <div id="quick-alert-window" className="absolute top-16 left-1/2 transform -translate-x-1/2 w-[380px] bg-[#0c0c0c]/90 border border-white/10 rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.9)] p-3.5 z-50 flex items-start gap-3 backdrop-blur-md select-none animate-slide-down font-sans">
      
      {/* Icon Badge */}
      <div className={`p-2.5 rounded-xl flex-shrink-0 mt-0.5 ${
        activeNotif.type === 'call' 
          ? 'bg-rose-500/10 border border-rose-500/20 text-rose-450' 
          : 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-450'
      }`}>
        {activeNotif.type === 'call' ? <PhoneCall size={15} /> : <MessageSquare size={15} />}
      </div>

      {/* Message Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between pb-1 border-b border-white/5 mb-2">
          <span className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
            {activeNotif.type === 'call' ? 'Telecom Ring Alert' : 'Message Synced'}
          </span>
          <span className="text-[9px] text-zinc-500 font-mono">{activeNotif.timestamp}</span>
        </div>
        
        <span className="text-xs font-bold text-white block truncate">{activeNotif.sender}</span>
        <span className="text-[11px] text-zinc-350 block truncate mt-1 leading-snug">{activeNotif.body}</span>

        {/* Action Panel: (Reply, Read aloud, Cancel) */}
        <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-white/5">
          <button
            id="notif-tts-btn"
            onClick={() => speakNotification(activeNotif)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] rounded-lg transition-colors border ${
              activeSpeech === activeNotif.id
                ? 'bg-teal-500/15 border-teal-500/30 text-teal-400 font-bold'
                : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/10 text-zinc-400 hover:text-white'
            }`}
          >
            <Volume2 size={11} className={activeSpeech === activeNotif.id ? 'animate-bounce' : ''} />
            {activeSpeech === activeNotif.id ? 'Reading Aloud...' : 'Read Aloud'}
          </button>

          <button
            id="notif-reply-btn"
            onClick={() => triggerQuickReply(activeNotif)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-zinc-300 hover:text-white transition-colors text-[10px] rounded-lg"
          >
            <CornerUpRight size={11} className="text-cyan-400" />
            Reply
          </button>
        </div>

      </div>

      {/* Dismiss Button */}
      <button 
        onClick={() => dismissNotification(activeNotif.id)} 
        className="text-zinc-500 hover:text-white p-1.5 ml-1 bg-white/5 rounded-full border border-white/5 transition-colors"
      >
        <X size={11} />
      </button>

    </div>
  );
}
