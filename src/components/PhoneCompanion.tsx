/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Smartphone, 
  Bluetooth, 
  Usb, 
  ShieldCheck, 
  Database, 
  Plus, 
  Music, 
  MessageSquare, 
  PhoneCall, 
  Key, 
  Play, 
  RefreshCw, 
  Terminal,
  Moon,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { ConnectionState, PermissionGrants, Track, NotificationItem } from '../types';

interface PhoneCompanionProps {
  connection: ConnectionState;
  setConnection: React.Dispatch<React.SetStateAction<ConnectionState>>;
  permissions: PermissionGrants;
  setPermissions: React.Dispatch<React.SetStateAction<PermissionGrants>>;
  localTracks: Track[];
  onAddLocalTrack: (title: string, artist: string, durationStr: string) => void;
  onSendSimulatedSms: (sender: string, text: string) => void;
  onSimulateIncomingCall: (sender: string, phone: string) => void;
  logs: string[];
  addLog: (msg: string) => void;
}

export default function PhoneCompanion({
  connection,
  setConnection,
  permissions,
  setPermissions,
  localTracks,
  onAddLocalTrack,
  onSendSimulatedSms,
  onSimulateIncomingCall,
  logs,
  addLog
}: PhoneCompanionProps) {
  // SMS injector state
  const [smsSender, setSmsSender] = useState('Wife ❤️');
  const [smsText, setSmsText] = useState('Are you close to the Levin shop yet? Waze says heavy traffic!');
  
  // Call injector state
  const [callSender, setCallSender] = useState('John (Toyota Master Tech)');
  const [callPhone, setCallPhone] = useState('+1 (800) 869-6826');

  // New track form state
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newDuration, setNewDuration] = useState('3:45');

  // Toggle Connection Handler
  const toggleBluetooth = () => {
    const nextVal = !connection.bluetoothConnected;
    addLog(`System: Bluetooth toggled to ${nextVal ? 'ON' : 'OFF'}`);
    
    setConnection(prev => {
      const isPaired = nextVal && prev.usbConnected ? true : prev.paired;
      const hasHandshake = nextVal && prev.usbConnected;
      
      if (nextVal) {
        addLog(`Baidu CarLife+: Initializing Bluetooth discovery protocol...`);
      } else {
        addLog(`Baidu CarLife+: Bluetooth link terminated.`);
      }

      if (hasHandshake) {
        addLog(`Toyota Levin: Dual-Channel Bluetooth + USB verified. Handshake success.`);
      }

      return {
        ...prev,
        bluetoothConnected: nextVal,
        paired: nextVal ? isPaired : false,
        handshakeCompleted: hasHandshake,
      };
    });
  };

  const toggleUsb = () => {
    const nextVal = !connection.usbConnected;
    addLog(`System: USB connection state changed to ${nextVal ? 'CONNECTED' : 'UNPLUGGED'}`);
    
    setConnection(prev => {
      const isPaired = nextVal && prev.bluetoothConnected ? true : prev.paired;
      const hasHandshake = nextVal && prev.bluetoothConnected;

      if (nextVal) {
        addLog(`Baidu CarLife+: USB physical tether detected on port (Toyota Levin System ID).`);
      } else {
        addLog(`Baidu CarLife+: USB physical link unplugged.`);
      }

      if (hasHandshake) {
        addLog(`Toyota Levin: Dual-Channel USB + Bluetooth validated. Handshake success.`);
      }

      return {
        ...prev,
        usbConnected: nextVal,
        paired: nextVal ? isPaired : false,
        handshakeCompleted: hasHandshake,
      };
    });
  };

  const runAutoPair = () => {
    addLog(`Companion: Attempting automatic Levin CarLife+ handshake...`);
    if (!connection.bluetoothConnected || !connection.usbConnected) {
      addLog(`Error: Auto-pair requires BOTH Bluetooth enabled and USB physical tether connected in Toyota Levin.`);
      return;
    }
    setConnection(prev => ({
      ...prev,
      paired: true,
      handshakeCompleted: true
    }));
    addLog(`Baidu CarLife+: Auto-pair successful. Remote screen casting activated @ 115200 Baud!`);
  };

  const handlePermissionToggle = (key: keyof PermissionGrants) => {
    const nextVal = !permissions[key];
    setPermissions(prev => ({
      ...prev,
      [key]: nextVal
    }));
    addLog(`Permissions: Access to [${key.toUpperCase()}] changed to ${nextVal ? 'GRANTED' : 'DENIED'}. Syncing with Levin system.`);
  };

  const handleAddTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newArtist) return;
    onAddLocalTrack(newTitle, newArtist, newDuration);
    setNewTitle('');
    setNewArtist('');
    addLog(`Database: Added track "${newTitle}" to local memory storage.`);
  };

  const handleSmsTrigger = () => {
    if (!smsText) return;
    onSendSimulatedSms(smsSender, smsText);
  };

  const handleCallTrigger = () => {
    onSimulateIncomingCall(callSender, callPhone);
  };

  return (
    <div id="phone-companion-root" className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden flex flex-col h-full shadow-2xl relative w-full font-sans text-neutral-200">
      {/* Phone Status Notch */}
      <div className="bg-neutral-950 px-5 py-2.5 flex justify-between items-center text-[11px] text-neutral-400 font-mono select-none">
        <div className="flex items-center gap-1">
          <Smartphone size={11} className="text-zinc-400" />
          <span>Android Companion</span>
        </div>
        <div className="w-16 h-4 bg-neutral-900 rounded-full border border-neutral-800 absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-zinc-700" />
        </div>
        <div className="flex items-center gap-1.5">
          <Bluetooth size={11} className={connection.bluetoothConnected ? "text-cyan-400" : "text-neutral-600"} />
          <Usb size={11} className={connection.usbConnected ? "text-cyan-400" : "text-neutral-600"} />
          <span>100% 🔋</span>
        </div>
      </div>

      {/* Main Container Scrollable */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        
        {/* Header Branding */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Levin Sync Manager
            </h1>
            <p className="text-xs text-neutral-400">
              Baidu CarLife+ Casting Client
            </p>
          </div>
          <div className="bg-neutral-800 p-2 rounded-xl border border-neutral-700">
            <Smartphone className="text-cyan-400" size={20} />
          </div>
        </div>

        {/* 1. Hardware Connections (Tethers) */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-3">
          <h2 className="text-xs font-semibold text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
            <Usb size={13} className="text-cyan-400" />
            Hardware Tether Settings
          </h2>
          <p className="text-[11px] text-neutral-400 leading-snug">
            Toyota Levin car screen relies on concurrent Bluetooth audio + USB video casting data pipelines. Connect both below.
          </p>

          <div className="grid grid-cols-2 gap-3 mt-2">
            {/* USB physical Switch */}
            <button
              id="usb-toggle-btn"
              onClick={toggleUsb}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                connection.usbConnected 
                  ? 'bg-zinc-800/80 border-cyan-800 text-white' 
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-400'
              }`}
            >
              <div className="space-y-0.5">
                <span className="text-xs font-medium block">USB Wire</span>
                <span className="text-[10px] text-zinc-400">{connection.usbConnected ? 'Connected' : 'Disconnected'}</span>
              </div>
              <Usb size={16} className={connection.usbConnected ? 'text-cyan-400' : 'text-neutral-500'} />
            </button>

            {/* Bluetooth audio switch */}
            <button
              id="bluetooth-toggle-btn"
              onClick={toggleBluetooth}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                connection.bluetoothConnected 
                  ? 'bg-zinc-800/80 border-cyan-800 text-white' 
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-400'
              }`}
            >
              <div className="space-y-0.5">
                <span className="text-xs font-medium block">Bluetooth</span>
                <span className="text-[10px] text-zinc-400">{connection.bluetoothConnected ? 'Paired (Le-Car)' : 'Disabled'}</span>
              </div>
              <Bluetooth size={16} className={connection.bluetoothConnected ? 'text-cyan-400' : 'text-neutral-500'} />
            </button>
          </div>

          {/* Quick Handshake Pairing button */}
          <button
            id="run-autopair-btn"
            onClick={runAutoPair}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium transition-all ${
              connection.bluetoothConnected && connection.usbConnected
                ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white hover:opacity-95 shadow-md shadow-cyan-900/10'
                : 'bg-neutral-900 text-neutral-500 cursor-not-allowed border border-neutral-800'
            }`}
          >
            <RefreshCw size={13} className={connection.handshakeCompleted ? 'animate-spin' : ''} />
            Auto-Pair CarLife+ System
          </button>
        </div>

        {/* 2. Sync Permissions grants */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-3">
          <h2 className="text-xs font-semibold text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-cyan-400" />
            Security Permissions
          </h2>
          <p className="text-[11px] text-neutral-400 leading-snug">
            Configure access tags for messages, media files, call logs, location, and dialing on Levin dash screen.
          </p>

          <div className="space-y-2 mt-2">
            {[
              { key: 'location', label: 'Tether GPS (Location Service)', desc: 'Shares phone GPS coordinate streams with CarLife Map' },
              { key: 'music', label: 'Local Music Library', desc: 'Syncs internal storage mp3 audio playlist metadata' },
              { key: 'messages', label: 'SMS & Messaging Threads', desc: 'Exposes active chat logs to dash center' },
              { key: 'callLogs', label: 'Call History Logs', desc: 'Allows Levin dashboard to render recent call logs' },
              { key: 'phone', label: 'Dials & Phone Calls', desc: 'Allows sending phone numbers to Android telephony' },
            ].map(({ key, label, desc }) => {
              const checked = permissions[key as keyof PermissionGrants];
              return (
                <div 
                  key={key} 
                  className="flex items-center justify-between py-2 border-b border-neutral-900 last:border-0 hover:bg-neutral-900/40 px-1 rounded-lg transition-colors"
                >
                  <div className="max-w-[75%]">
                    <span className="text-xs font-medium block text-neutral-200">{label}</span>
                    <span className="text-[10px] text-neutral-500 block leading-tight">{desc}</span>
                  </div>
                  <button
                    id={`perm-btn-${key}`}
                    onClick={() => handlePermissionToggle(key as keyof PermissionGrants)}
                    className="text-neutral-400 hover:text-white transition-colors"
                  >
                    {checked ? (
                      <ToggleRight size={26} className="text-teal-400" />
                    ) : (
                      <ToggleLeft size={26} className="text-neutral-600" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Simulated Injectors (Demos) */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-3">
          <h2 className="text-xs font-semibold text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
            <MessageSquare size={13} className="text-cyan-400" />
            Simulate App Events (Testing)
          </h2>
          <p className="text-[11px] text-neutral-400 leading-snug">
            Inject artificial incoming messages or calls to verify Toyota Levin overlay notifications, alerts, and handsfree pick up.
          </p>

          {/* SMS Simulation Injector */}
          <div className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 space-y-2">
            <span className="text-[10px] font-semibold text-neutral-400 block uppercase">Simulate SMS Msg</span>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Sender"
                value={smsSender}
                onChange={(e) => setSmsSender(e.target.value)}
                className="col-span-1 bg-neutral-950 border border-neutral-800 rounded-lg py-1 px-2 text-xs text-white focus:outline-none focus:border-cyan-800 text-ellipsis overflow-hidden"
              />
              <input
                type="text"
                placeholder="Text Message Body Content"
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                className="col-span-2 bg-neutral-950 border border-neutral-800 rounded-lg py-1 px-2 text-xs text-white focus:outline-none focus:border-cyan-800"
              />
            </div>
            <button
              id="send-sms-simulation-btn"
              onClick={handleSmsTrigger}
              className="w-full py-1 text-center bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium rounded-lg text-cyan-400 border border-zinc-700 hover:border-cyan-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <MessageSquare size={12} />
              Push Simulated SMS Notification
            </button>
          </div>

          {/* Incoming Call Simulation Injector */}
          <div className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 space-y-2">
            <span className="text-[10px] font-semibold text-neutral-400 block uppercase">Simulate Phone Call</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Caller Name"
                value={callSender}
                onChange={(e) => setCallSender(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg py-1 px-2 text-xs text-white focus:outline-none focus:border-cyan-800"
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={callPhone}
                onChange={(e) => setCallPhone(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg py-1 px-2 text-xs text-white focus:outline-none focus:border-cyan-800"
              />
            </div>
            <button
              id="simulate-call-simulation-btn"
              onClick={handleCallTrigger}
              className="w-full py-1 text-center bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium rounded-lg text-rose-400 border border-zinc-700 hover:border-rose-900 transition-colors flex items-center justify-center gap-1.5"
            >
              <PhoneCall size={12} />
              Push Simulated Call Notification
            </button>
          </div>
        </div>

        {/* 4. Local Music Sync Storage */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-3">
          <h2 className="text-xs font-semibold text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
            <Music size={13} className="text-cyan-400" />
            Local Music Playlist Management
          </h2>
          <p className="text-[11px] text-neutral-400 leading-snug">
            Toyota Levin center screen syncs audio tracks directly from your phone storage files. Edit custom local list items.
          </p>

          <form onSubmit={handleAddTrack} className="bg-neutral-900 p-3 rounded-xl border border-neutral-800 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Song Title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg py-1.5 px-2.5 text-xs text-white focus:outline-none focus:border-cyan-800"
                required
              />
              <input
                type="text"
                placeholder="Artist Name"
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg py-1.5 px-2.5 text-xs text-white focus:outline-none focus:border-cyan-800"
                required
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Length (e.g. 3:12)"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg py-1 px-2.5 text-xs text-white focus:outline-none focus:border-cyan-800 max-w-[100px]"
              />
              <button
                type="submit"
                className="flex-1 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg py-1 px-3 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
              >
                <Plus size={13} /> Add Track to Storage
              </button>
            </div>
          </form>

          {/* Sync Metadata List Display */}
          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {localTracks.map((item) => (
              <div 
                key={item.id} 
                className="flex items-center gap-2 bg-neutral-900/60 p-2 rounded-lg border border-neutral-900"
              >
                <img src={item.artworkUrl} alt={item.title} className="w-8 h-8 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold block text-white truncate">{item.title}</span>
                  <span className="text-[10px] text-neutral-400 block truncate">{item.artist}</span>
                </div>
                <div className="text-[10px] text-neutral-500 font-mono">
                  {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 5. Logs Console at Footer */}
      <div className="bg-neutral-950 border-t border-neutral-800 p-3 h-32 flex flex-col font-mono select-none">
        <div className="flex items-center justify-between text-[10px] text-neutral-400 font-bold tracking-tight uppercase mb-1.5 pb-1 border-b border-neutral-900">
          <span className="flex items-center gap-1 text-cyan-400">
            <Terminal size={11} /> Log Console (Toyota Levin Client)
          </span>
          <span className="text-[8px] px-1 bg-neutral-800 text-neutral-300 rounded">SYS TETHER v4.1</span>
        </div>
        <div className="flex-1 overflow-y-auto text-[9px] text-zinc-400 space-y-0.5 pr-1">
          {logs.map((log, index) => (
            <div key={index} className="leading-relaxed border-l-2 border-neutral-800 pl-1.5 py-0.5">
              <span className="text-neutral-500">[{new Date().toLocaleTimeString()}]</span> {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
