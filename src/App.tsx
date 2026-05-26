/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Tv, 
  HelpCircle, 
  Cpu, 
  Compass, 
  Calendar, 
  User, 
  MapPin, 
  Wifi, 
  Shuffle, 
  Terminal,
  Layers,
  Sparkles,
  Bookmark
} from 'lucide-react';
import { ConnectionState, PermissionGrants, Track, CallLog, MessageThread, RouteState, NotificationItem } from './types';
import { MOCK_TRACKS, MOCK_CALL_LOGS, MOCK_MESSAGE_THREADS } from './mockData';

// Importing screens
import PhoneCompanion from './components/PhoneCompanion';
import CarDashboard from './components/CarDashboard';

export default function App() {
  
  // Connection state
  const [connection, setConnection] = useState<ConnectionState>({
    bluetoothConnected: true,
    usbConnected: true,
    paired: true,
    handshakeCompleted: true,
    connectionMode: 'usb',
    baudRate: 115200,
  });

  // Permission grants
  const [permissions, setPermissions] = useState<PermissionGrants>({
    location: true,
    music: true,
    messages: true,
    callLogs: true,
    phone: true,
  });

  // Data lists
  const [localTracks, setLocalTracks] = useState<Track[]>(MOCK_TRACKS);
  const [callLogs, setCallLogs] = useState<CallLog[]>(MOCK_CALL_LOGS);
  const [messageThreads, setMessageThreads] = useState<MessageThread[]>(MOCK_MESSAGE_THREADS);
  
  // Active HUD routing coordinates
  const [route, setRoute] = useState<RouteState>({
    isNavigating: false,
    destination: '',
    eta: '',
    remainingTime: '',
    distance: '',
    currentTurn: '',
    speedLimit: 0,
    speed: 0,
    routes: [],
  });

  // Active toast overlay alerts queues
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // System debugging console logs
  const [logs, setLogs] = useState<string[]>([
    'Baidu CarLife+: Client service initialized.',
    'System: Sync server listening on secure local tethers.',
    'Baidu CarLife+: Autodetected Toyota Levin infotainment v2026.',
    'Toyota Levin: Handshake completed successfully.'
  ]);

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 40)); // Keep last 40 lines
  };

  // Active Ongoing Telephony Call info state
  const [activeCall, setActiveCall] = useState<{ isCalling: boolean; name: string; phone: string; isIncoming: boolean; timestamp: string } | null>(null);

  // Initial greeting notification triggers on boot to make the app interactive on startup
  useEffect(() => {
    const notifyTimer = setTimeout(() => {
      if (connection.handshakeCompleted && connection.paired && permissions.messages) {
        const welcomeNotif: NotificationItem = {
          id: 'welcome_sms',
          type: 'sms',
          title: 'SMS Alert',
          sender: 'Wife ❤️',
          body: 'Enjoying the Levin custom sports model? Waze says Grand Avenue traffic is light!',
          timestamp: 'Just Now'
        };
        setNotifications([welcomeNotif]);
        addLog(`Notification Core: Queued greeting alert from "Wife ❤️" on dashboard.`);
      }
    }, 3000);
    return () => clearTimeout(notifyTimer);
  }, []);

  // Handlers for Phone interactions syncing directly into Car dashboard
  const handleAddLocalTrack = (title: string, artist: string, durationStr: string) => {
    // Parse duration (e.g. 3:45 -> 225 secs)
    const parts = durationStr.split(':');
    const mins = parseInt(parts[0]) || 3;
    const secs = parseInt(parts[1]) || 0;
    const duration = mins * 60 + secs;

    const newTrack: Track = {
      id: 'd_added_' + Date.now(),
      title,
      artist,
      album: 'Synced Mobile Files',
      duration,
      artworkUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=150&auto=format&fit=crop&q=60',
      source: 'device'
    };

    setLocalTracks(prev => [...prev, newTrack]);
    addLog(`Companion Sync: Pushed metadata of "${title}" to synced Toyota catalog.`);
  };

  const handleSendSimulatedSms = (sender: string, text: string) => {
    if (!permissions.messages) {
      addLog(`Casting Error: SMS permission blocked. Simulated text notification filtered.`);
      return;
    }

    // Update active conversations or make a new one
    setMessageThreads(prev => {
      const threadExists = prev.some(t => t.contactName === sender);
      if (threadExists) {
        return prev.map(t => {
          if (t.contactName === sender) {
            return {
              ...t,
              unread: true,
              chats: [
                ...t.chats,
                { text, sender: 'them', time: 'Just Now' }
              ]
            };
          }
          return t;
        });
      } else {
        const newThread: MessageThread = {
          id: 't_custom_' + Date.now(),
          contactName: sender,
          phone: '+1 (555) 000-0000',
          unread: true,
          chats: [
            { text, sender: 'them', time: 'Just Now' }
          ]
        };
        return [newThread, ...prev];
      }
    });

    const newSms: NotificationItem = {
      id: 'sms_' + Date.now(),
      type: 'sms',
      title: 'New Message',
      sender,
      body: text,
      timestamp: 'Just Now'
    };

    setNotifications([newSms]);
    addLog(`Telemetry Hub: Received inline message alert from ${sender} (Simulated packet).`);
  };

  const handleSimulateIncomingCall = (sender: string, phone: string) => {
    if (!permissions.phone) {
      addLog(`Casting Error: Telephony access restricted. Call packets filtered.`);
      return;
    }

    setActiveCall({
      isCalling: true,
      name: sender,
      phone,
      isIncoming: true,
      timestamp: new Date().toLocaleTimeString(),
    });
    addLog(`Telemetry Hub: Received incoming ring alert packet from "${sender}" at ${phone}.`);
  };

  return (
    <div id="application-wrapper" className="min-h-screen bg-[#080808] text-slate-100 flex flex-col antialiased">
      
      {/* 1. Global Navigation workspace Header */}
      <header className="border-b border-white/5 bg-gradient-to-b from-black/40 to-transparent px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 select-none">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <Cpu className="text-blue-500 animate-pulse" size={20} />
            <span className="bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">Toyota Levin CarLife+ Casting Emulator</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Simulate how your Android Phone Companion casts dynamic road maps, media catalogs, calls, and notifications to your Levin Car Screen via Baidu CarLife+ channels.
          </p>
        </div>

        {/* Sync telemetry information tags */}
        <div className="flex gap-4 text-xs font-mono text-slate-400">
          <div className="bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-1.5 text-slate-300">
            <Calendar size={12} className="text-blue-500" />
            <span>2026-05-26</span>
          </div>
          <div className="bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20 flex items-center gap-1.5 text-blue-400">
            <User size={12} />
            <span>Levin Driver</span>
          </div>
        </div>
      </header>

      {/* 2. Primary Side-By-Side Split screen columns container */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-[1550px] mx-auto w-full">
        
        {/* Left column: Physical Android Companion Screen (Mobile scale) */}
        <div className="lg:col-span-1 xl:col-span-5 h-[760px] flex flex-col">
          <div className="flex items-center justify-between mb-2 px-1 text-xs text-slate-400 font-bold tracking-widest uppercase">
            <span className="flex items-center gap-1">
              <Smartphone size={13} className="text-blue-500" /> Phone Companion Viewport
            </span>
            <span className="text-[10px] bg-white/5 text-slate-300 border border-white/10 font-mono px-2 py-0.5 rounded-full tracking-normal">Sync client active</span>
          </div>
          <div className="flex-1 flex min-h-0 bg-[#0d0d0d] rounded-[32px] overflow-hidden self-center w-full max-w-[370px] lg:max-w-none shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/5">
            <PhoneCompanion
              connection={connection}
              setConnection={setConnection}
              permissions={permissions}
              setPermissions={setPermissions}
              localTracks={localTracks}
              onAddLocalTrack={handleAddLocalTrack}
              onSendSimulatedSms={handleSendSimulatedSms}
              onSimulateIncomingCall={handleSimulateIncomingCall}
              logs={logs}
              addLog={addLog}
            />
          </div>
        </div>

        {/* Right column: Toyota Levin Widescreen receiver Display (Tesla/Volvo widescreen dashboard scale) */}
        <div className="lg:col-span-1 xl:col-span-7 h-full flex flex-col">
          <div className="flex items-center justify-between mb-2 px-1 text-xs text-slate-400 font-bold tracking-widest uppercase">
            <span className="flex items-center gap-1.5">
              <Tv size={13} className="text-blue-500" /> Toyota Levin Dashboard Screen
            </span>
            <span className="text-[10px] bg-white/5 text-slate-300 border border-white/10 font-mono px-2 py-0.5 rounded-full tracking-normal">Baidu Receiver Simulator</span>
          </div>
          
          <div className="flex-1 flex flex-col justify-center min-h-[460px] xl:min-h-[520px]">
            <CarDashboard
              connection={connection}
              permissions={permissions}
              localTracks={localTracks}
              callLogs={callLogs}
              setCallLogs={setCallLogs}
              messageThreads={messageThreads}
              setMessageThreads={setMessageThreads}
              route={route}
              setRoute={setRoute}
              notifications={notifications}
              setNotifications={setNotifications}
              addLog={addLog}
              activeCall={activeCall}
              setActiveCall={setActiveCall}
            />
          </div>

          {/* Quick-Access Helper Guide & specifications cards */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            
            {/* Guide Card 1 */}
            <div className="bg-[#1a1a1a] border border-white/5 p-4 rounded-[24px] flex items-start gap-3 shadow-lg">
              <div className="p-2.5 bg-blue-600/10 border border-blue-500/20 rounded-xl text-blue-500 flex-shrink-0">
                <Sparkles size={14} className="animate-spin-slow" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">Gemini Voice Commands</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                  Click the Sidebar Mic icon on Levin Dashboard screen to open the Voice assistant. Type commands like <i>"navigate to Central Park"</i> or <i>"play Starboy"</i>. Gemini will parse them into direct car screen commands!
                </p>
              </div>
            </div>

            {/* Guide Card 2 */}
            <div className="bg-[#1a1a1a] border border-white/5 p-4 rounded-[24px] flex items-start gap-3 shadow-lg">
              <div className="p-2.5 bg-emerald-600/10 border border-emerald-500/20 rounded-xl text-emerald-500 flex-shrink-0">
                <Tv size={14} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">Baidu CarLife+ Screen touch</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                  The dashboard acts as an interactive cast receiver mirroring the companion database over high-speed USB channels. Clicking elements trigger real HUD responses!
                </p>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* 3. Humble footer disclaimer */}
      <footer className="border-t border-white/5 bg-black/40 p-4 text-center text-[10px] text-slate-600 font-mono select-none">
        <span>© 2026 TOYOTA LEVIN • BAIDU CARLIFE+ SYSTEM EMULATION ENGINE • CONVERGENT FLUID INTERFACE</span>
      </footer>

    </div>
  );
}
