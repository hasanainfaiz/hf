/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Phone, 
  MessageSquare, 
  PhoneCall, 
  PhoneMissed, 
  PhoneOff, 
  User, 
  Users, 
  Grid, 
  Check, 
  Send, 
  Clock, 
  Mail, 
  FileText,
  Volume2,
  MicOff,
  Bluetooth
} from 'lucide-react';
import { CallLog, MessageThread, PermissionGrants, ChatMessage } from '../../types';

interface PhoneWidgetProps {
  permissions: PermissionGrants;
  callLogs: CallLog[];
  setCallLogs: React.Dispatch<React.SetStateAction<CallLog[]>>;
  messageThreads: MessageThread[];
  setMessageThreads: React.Dispatch<React.SetStateAction<MessageThread[]>>;
  activeCall: { isCalling: boolean; name: string; phone: string; isIncoming: boolean; timestamp: string } | null;
  setActiveCall: React.Dispatch<React.SetStateAction<{ isCalling: boolean; name: string; phone: string; isIncoming: boolean; timestamp: string } | null>>;
  addLog: (msg: string) => void;
  initialPhoneTab: 'keypad' | 'contacts' | 'recent' | 'messages';
}

export default function PhoneWidget({
  permissions,
  callLogs,
  setCallLogs,
  messageThreads,
  setMessageThreads,
  activeCall,
  setActiveCall,
  addLog,
  initialPhoneTab
}: PhoneWidgetProps) {
  const [activeTab, setActiveTab] = useState<'keypad' | 'recents' | 'contacts' | 'messages'>(
    initialPhoneTab === 'recent' ? 'recents' : initialPhoneTab
  );

  const [dialNum, setDialNum] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [customReply, setCustomReply] = useState('');

  // Ongoing Call Timer
  const [callSecs, setCallSecs] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeCall && activeCall.isCalling && !activeCall.isIncoming) {
      timer = setInterval(() => {
        setCallSecs(prev => prev + 1);
      }, 1000);
    } else {
      setCallSecs(0);
    }
    return () => clearInterval(timer);
  }, [activeCall]);

  const handleKeyPress = (char: string) => {
    setDialNum(prev => prev + char);
  };

  const deleteDialNum = () => {
    setDialNum(prev => prev.slice(0, -1));
  };

  const handleInitiateCall = (name: string, phoneNumber: string) => {
    if (!permissions.phone) {
      addLog(`Telephony Error: Call access privilege denied. Access locked.`);
      return;
    }
    setActiveCall({
      isCalling: true,
      name,
      phone: phoneNumber,
      isIncoming: false,
      timestamp: new Date().toLocaleTimeString(),
    });
    addLog(`Telephony: Dialing "${name}" at ${phoneNumber} hands-free via Levin CarLife+...`);
  };

  const handleEndCall = () => {
    if (activeCall) {
      // Append dialing call logs
      const logName = activeCall.name || activeCall.phone;
      const newCallItem: CallLog = {
        id: 'c_auto_' + Date.now(),
        name: logName,
        phone: activeCall.phone,
        type: activeCall.isIncoming ? 'incoming' : 'outgoing',
        timestamp: 'Just Now'
      };
      setCallLogs(prev => [newCallItem, ...prev]);
      addLog(`Telephony: Call with "${logName}" ended. Duration ${Math.floor(callSecs / 60)}m ${callSecs % 60}s. Saved to History.`);
    }
    setActiveCall(null);
    setCallSecs(0);
  };

  const handleAcceptCall = () => {
    if (activeCall) {
      setActiveCall({
        ...activeCall,
        isIncoming: false // transition to running call connected state!
      });
      addLog(`Telephony: Incoming call from "${activeCall.name}" accepted by user gesture.`);
    }
  };

  const handleRejectCall = () => {
    if (activeCall) {
      // Log missed call
      const missedItem: CallLog = {
        id: 'c_miss_' + Date.now(),
        name: activeCall.name,
        phone: activeCall.phone,
        type: 'missed',
        timestamp: 'Just Now'
      };
      setCallLogs(prev => [missedItem, ...prev]);
      addLog(`Telephony: Call from "${activeCall.name}" declined/missed.`);
    }
    setActiveCall(null);
  };

  const handleSendReply = (threadId: string, text: string) => {
    if (!text) return;
    setMessageThreads(prev => prev.map(t => {
      if (t.id === threadId) {
        return {
          ...t,
          chats: [
            ...t.chats,
            { text, sender: 'me', time: 'Just Now' }
          ],
          unread: false
        };
      }
      return t;
    }));
    setCustomReply('');
    addLog(`Messaging Service: Sent text reply "${text}" via synced Bluetooth profile.`);
  };

  const formatCallTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Quick SMS canned answers
  const QUICK_REPLIES = [
    'Driving Toyota Levin now 🚗',
    'Stuck in traffic near Levin Shop',
    'Arriving in 10 minutes!',
    'Ok, got it.'
  ];

  // List of preloaded contacts
  const CONTACTS_LIST = [
    { name: 'Wife ❤️', phone: '+1 (555) 987-6543' },
    { name: 'Boss', phone: '+1 (555) 123-4567' },
    { name: 'Dad', phone: '+1 (555) 345-6789' },
    { name: 'John (Toyota Master Tech)', phone: '+1 (800) 869-6826' },
    { name: 'Levin Car Dealer Office', phone: '+1 (555) 755-9000' }
  ];

  const selectedThread = messageThreads.find(t => t.id === selectedThreadId);

  return (
    <div id="phone-widget-root" className="h-full w-full bg-[#0d0d0d] rounded-[24px] overflow-hidden text-white flex border border-white/5">
      
      {/* Dynamic Sub-tab Selector sidebar on the Left of the Phone Widget */}
      <div className="w-[120px] bg-black/45 border-r border-white/5 flex flex-col justify-around py-3 px-1 select-none flex-shrink-0">
        {[
          { key: 'keypad', label: 'Keypad', icon: Grid },
          { key: 'recents', label: 'Recent', icon: Clock },
          { key: 'contacts', label: 'Contacts', icon: Users },
          { key: 'messages', label: 'Messages', icon: MessageSquare }
        ].map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              id={`phone-subtab-${tab.key}`}
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as any);
                setSelectedThreadId(null);
              }}
              className={`flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl transition-all duration-300 cursor-pointer ${
                isActive 
                  ? 'bg-white/5 text-cyan-400 font-bold shadow-md border border-white/5' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <IconComponent size={15} />
              <span className="text-[10px] font-semibold tracking-wide uppercase">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Primary tab Content Panels */}
      <div className="flex-1 bg-transparent overflow-y-auto relative p-4 flex flex-col">
        
        {/* CHECK IF TELEPHONY PERMISSIONS ALLOW HISTORY AT LEAST */}
        {!permissions.phone && activeTab !== 'messages' && (
          <div className="absolute inset-0 bg-[#0d0d0d]/95 flex flex-col items-center justify-center p-6 text-center z-10">
            <div className="bg-white/5 border border-white/5 p-4 rounded-full mb-3 text-cyan-400">
              <PhoneOff size={28} className="animate-pulse" />
            </div>
            <h3 className="text-sm font-semibold text-white">Call Permissions Blocked</h3>
            <p className="text-xs text-zinc-500 max-w-xs mt-1">
              "Dials & Phone Calls" access is denied on your Android phone. Toggle permissions in companion view to allow.
            </p>
          </div>
        )}

        {/* DIAL PAD PANEL */}
        {activeTab === 'keypad' && permissions.phone && (
          <div className="flex-1 flex gap-5 select-none items-center justify-center max-w-md mx-auto">
            {/* Input and dials */}
            <div className="flex flex-col gap-3 justify-center">
              <div className="bg-black/40 px-4 py-2.5 rounded-xl border border-white/5 flex items-center justify-between min-w-[160px] h-10">
                <span className="text-sm font-extrabold tracking-wider text-white font-mono">{dialNum || 'Dial Number'}</span>
                {dialNum && (
                  <button onClick={deleteDialNum} className="text-zinc-500 hover:text-white text-xs">⌫</button>
                )}
              </div>
              <button
                id="dialer-call-btn"
                onClick={() => handleInitiateCall('Unknown Contact', dialNum)}
                disabled={!dialNum}
                className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors disabled:bg-neutral-900 disabled:text-neutral-600"
              >
                <Phone size={12} fill="currentColor" /> Call Connected
              </button>
            </div>

            {/* Matrix click circle dials */}
            <div className="grid grid-cols-3 gap-1.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((char) => (
                <button
                  id={`dial-pad-char-${char === '*' ? 'star' : char === '#' ? 'hash' : char}`}
                  key={char}
                  onClick={() => handleKeyPress(char)}
                  className="w-10 h-10 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800/60 text-xs font-bold flex flex-col justify-center items-center transition-transform hover:scale-105"
                >
                  <span>{char}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* RECENTS LOG HISTORY */}
        {activeTab === 'recents' && permissions.phone && (
          <div className="flex-1 space-y-2 select-none">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block border-b border-neutral-900 pb-1 mb-2">Recent Call Logs</span>
            <div className="space-y-1.5 h-[160px] overflow-y-auto pr-1">
              {callLogs.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-neutral-900/40 hover:bg-neutral-900 p-2.5 rounded-xl border border-neutral-900 flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-lg ${
                      item.type === 'missed' ? 'bg-rose-900/20 text-rose-500' : 'bg-emerald-900/20 text-emerald-500'
                    }`}>
                      {item.type === 'missed' ? <PhoneMissed size={13} /> : <PhoneCall size={13} />}
                    </div>
                    <div>
                      <span className="text-xs font-bold block text-zinc-100">{item.name}</span>
                      <span className="text-[10px] text-zinc-500 font-mono block mt-0.5">{item.phone} • {item.timestamp}</span>
                    </div>
                  </div>
                  <button
                    id={`recall-btn-${item.id}`}
                    onClick={() => handleInitiateCall(item.name, item.phone)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 bg-neutral-800 rounded-lg text-cyan-400 hover:text-white transition-all text-xs flex items-center gap-1"
                  >
                    <Phone size={10} fill="currentColor" /> Dial
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT TABLE */}
        {activeTab === 'contacts' && permissions.phone && (
          <div className="flex-1 space-y-2 select-none">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block border-b border-neutral-900 pb-1 mb-2">Synced Phone Book</span>
            <div className="space-y-1.5 h-[160px] overflow-y-auto pr-1">
              {CONTACTS_LIST.map((item) => (
                <div 
                  key={item.name} 
                  className="bg-neutral-900/40 hover:bg-neutral-900 p-2 border border-neutral-900 rounded-xl flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-neutral-800 rounded-full flex items-center justify-center border border-neutral-700">
                      <User size={12} className="text-cyan-400" />
                    </div>
                    <div>
                      <span className="text-xs font-bold block text-zinc-100">{item.name}</span>
                      <span className="text-[9px] text-zinc-500 font-mono block mt-0.5">{item.phone}</span>
                    </div>
                  </div>
                  <button
                    id={`contact-call-${item.name.split(' ')[0]}`}
                    onClick={() => handleInitiateCall(item.name, item.phone)}
                    className="bg-neutral-800 hover:bg-neutral-700 py-1 px-3 border border-zinc-700 text-[10px] font-semibold text-emerald-400 hover:text-white rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Phone size={9} fill="currentColor" /> Call
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MESSAGES PORTFOLIO FOLDER */}
        {activeTab === 'messages' && (
          <div className="flex-1 flex flex-col relative">
            {/* Sync permission safeguard */}
            {!permissions.messages && (
              <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center p-6 text-center z-10">
                <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-full mb-3 text-cyan-400">
                  <Mail size={28} className="animate-pulse" />
                </div>
                <h3 className="text-sm font-semibold text-white">SMS Access Denied</h3>
                <p className="text-xs text-zinc-500 max-w-xs mt-1">
                  The Toyota Levin companion lacks access to private text alerts. Enable "SMS & Messages" on your phone Companion.
                </p>
              </div>
            )}

            {permissions.messages && !selectedThreadId ? (
              /* Threads List view */
              <div className="flex-1 space-y-1.5 select-none h-[160px] overflow-y-auto pr-1">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block border-b border-neutral-900 pb-1 mb-2">Message Center</span>
                {messageThreads.map((t) => (
                  <button
                    id={`thread-select-${t.id}`}
                    key={t.id}
                    onClick={() => {
                      setSelectedThreadId(t.id);
                      // mark read
                      setMessageThreads(prev => prev.map(m => m.id === t.id ? { ...m, unread: false } : m));
                    }}
                    className="w-full bg-neutral-900/40 hover:bg-neutral-900 border border-neutral-900/60 p-2.5 rounded-xl text-left transition-colors flex items-center justify-between"
                  >
                    <div className="truncate pr-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold block text-zinc-100">{t.contactName}</span>
                        {t.unread && <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />}
                      </div>
                      <span className="text-[10px] text-zinc-400 block truncate mt-1">{t.chats[t.chats.length - 1]?.text}</span>
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono">{t.chats[t.chats.length - 1]?.time}</span>
                  </button>
                ))}
              </div>
            ) : permissions.messages && selectedThread ? (
              /* Chat Thread Conversation panel */
              <div className="flex-1 flex flex-col h-[180px]">
                
                {/* Thread Header back button */}
                <div className="flex justify-between items-center pb-2 border-b border-neutral-900 mb-2 flex-shrink-0 select-none">
                  <button
                    id="thread-back-btn"
                    onClick={() => setSelectedThreadId(null)}
                    className="text-[10px] bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-zinc-400 px-2 py-0.5 rounded-lg font-bold flex items-center gap-0.5"
                  >
                    ❮ Back
                  </button>
                  <span className="text-xs font-extrabold text-[#1199ee]">{selectedThread.contactName}</span>
                  <span className="text-[9px] text-zinc-500 font-mono">{selectedThread.phone}</span>
                </div>

                {/* Bubble Scroll */}
                <div className="flex-1 space-y-1.5 overflow-y-auto p-1.5 flex flex-col pr-1">
                  {selectedThread.chats.map((c, i) => {
                    const isMe = c.sender === 'me';
                    return (
                      <div 
                        key={i} 
                        className={`max-w-[80%] rounded-2xl p-2 text-xs leading-relaxed ${
                          isMe 
                            ? 'bg-neutral-800 text-neutral-100 font-medium self-end border border-neutral-800 rounded-tr-none' 
                            : 'bg-[#1a1b1c] text-neutral-300 self-start border border-neutral-900 rounded-tl-none'
                        }`}
                      >
                        <div>{c.text}</div>
                        <div className="text-[8px] text-zinc-500 text-right mt-0.5 font-mono">{c.time}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Canned / Quick Reply Answer Chips scrolling */}
                <div className="flex gap-1.5 overflow-x-auto py-2 flex-shrink-0 border-t border-neutral-900 scrollbar-none select-none">
                  {QUICK_REPLIES.map((rep) => (
                    <button
                      id={`quick-reply-pill-${rep.split(' ')[0]}`}
                      key={rep}
                      onClick={() => handleSendReply(selectedThread.id, rep)}
                      className="bg-[#1c1d1e] hover:bg-neutral-800 border border-neutral-800 px-3 py-1.5 rounded-full text-[10px] font-medium text-cyan-400 hover:text-white transition-colors flex-shrink-0"
                    >
                      {rep}
                    </button>
                  ))}
                </div>

                {/* Chat Custom input fields */}
                <div className="flex gap-1.5 items-center flex-shrink-0">
                  <input
                    type="text"
                    placeholder="Type customized driving reply..."
                    value={customReply}
                    onChange={(e) => setCustomReply(e.target.value)}
                    className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-1 text-[11px] text-white focus:outline-none"
                  />
                  <button
                    id="custom-reply-send-btn"
                    onClick={() => handleSendReply(selectedThread.id, customReply)}
                    className="p-1.5 bg-cyan-700 hover:bg-cyan-600 rounded-xl text-white transition-colors"
                  >
                    <Send size={11} />
                  </button>
                </div>

              </div>
            ) : null}

          </div>
        )}

      </div>

      {/* 3. ACTIVE ONGOING FULL SCREEN DIALOG POPUP FOR TELEPHONY CALLS */}
      {activeCall && permissions.phone && (
        <div id="active-call-modal-overlay" className="absolute inset-0 bg-black/95 backdrop-blur-md flex flex-col justify-between p-6 z-40 select-none animate-fade-in font-sans">
          
          {/* Top Dialer Status metadata */}
          <div className="text-center pt-2">
            <div className="w-16 h-16 bg-[#131313] border border-white/10 rounded-full flex items-center justify-center mx-auto mb-3 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
              <User size={28} className="text-cyan-400 animate-pulse" />
            </div>
            
            <h2 className="text-base font-extrabold text-white tracking-wide">
              {activeCall.name || 'Unknown Call'}
            </h2>
            
            <p className="text-xs text-cyan-450 font-mono mt-1 font-semibold flex items-center justify-center gap-1">
              <Bluetooth size={12} className="animate-spin-slow" />
              {activeCall.isIncoming ? 'INCOMING LEVIN RINGING...' : `CONNECTED LEVIN AUDIO • ${formatCallTime(callSecs)}`}
            </p>
            
            <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{activeCall.phone}</p>
          </div>

          {/* Keypad dial choices inside calls */}
          <div className="flex justify-center gap-8 py-3">
            <button 
              id="active-call-mute-toggle"
              onClick={() => setIsMuted(!isMuted)} 
              className={`p-3 rounded-full border transition-all ${isMuted ? 'bg-white/15 text-white border-white/20' : 'bg-transparent text-zinc-400 border-white/5 hover:bg-white/5'}`}
            >
              <MicOff size={16} />
            </button>
            <button 
              id="active-call-speaker-toggle"
              onClick={() => setIsSpeaker(!isSpeaker)} 
              className={`p-3 rounded-full border transition-all ${isSpeaker ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' : 'bg-transparent text-zinc-400 border-white/5 hover:bg-white/5'}`}
            >
              <Volume2 size={16} />
            </button>
          </div>

          {/* Action buttons controls: (Declined / Rejected / Accept) */}
          <div className="flex gap-12 items-center justify-center pb-4">
            
            {/* If incoming, provide GREEN accept key */}
            {activeCall.isIncoming ? (
              <>
                <button
                  id="active-call-decline-btn"
                  onClick={handleRejectCall}
                  className="bg-rose-600 hover:bg-rose-500 text-white p-4 rounded-full shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-transform hover:scale-105 flex items-center justify-center border border-rose-800"
                >
                  <PhoneOff size={20} fill="currentColor" />
                </button>
                <button
                  id="active-call-accept-btn"
                  onClick={handleAcceptCall}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-transform hover:scale-105 flex items-center justify-center border border-emerald-800"
                >
                  <Phone size={20} fill="currentColor" />
                </button>
              </>
            ) : (
              /* If outgoing or running ongoing, give RED decline */
              <button
                id="active-call-hangup-btn"
                onClick={handleEndCall}
                className="bg-rose-600 hover:bg-rose-500 text-white p-4 rounded-full shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-transform hover:scale-105 flex items-center justify-center border border-white/10"
              >
                <PhoneOff size={20} fill="currentColor" />
              </button>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
