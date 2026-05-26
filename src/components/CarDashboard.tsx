/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Map, 
  Music, 
  Youtube, 
  Phone, 
  Settings, 
  Mic, 
  Usb, 
  Bluetooth, 
  Wifi, 
  Signal, 
  AlertCircle,
  Clock,
  Battery,
  ShieldAlert,
  Compass,
  LayoutGrid
} from 'lucide-react';
import { ConnectionState, PermissionGrants, Track, VideoItem, CallLog, MessageThread, RouteState, NotificationItem } from '../types';

// Importing widget components
import MapsWidget from './widgets/MapsWidget';
import MusicWidget from './widgets/MusicWidget';
import VideoWidget from './widgets/VideoWidget';
import PhoneWidget from './widgets/PhoneWidget';
import SettingsWidget from './widgets/SettingsWidget';
import NotificationsOverlay from './widgets/NotificationsOverlay';
import VoiceAssistant from './VoiceAssistant';

interface CarDashboardProps {
  connection: ConnectionState;
  permissions: PermissionGrants;
  localTracks: Track[];
  callLogs: CallLog[];
  setCallLogs: React.Dispatch<React.SetStateAction<CallLog[]>>;
  messageThreads: MessageThread[];
  setMessageThreads: React.Dispatch<React.SetStateAction<MessageThread[]>>;
  route: RouteState;
  setRoute: React.Dispatch<React.SetStateAction<RouteState>>;
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  addLog: (msg: string) => void;
  activeCall: { isCalling: boolean; name: string; phone: string; isIncoming: boolean; timestamp: string } | null;
  setActiveCall: React.Dispatch<React.SetStateAction<{ isCalling: boolean; name: string; phone: string; isIncoming: boolean; timestamp: string } | null>>;
}

type ActiveTab = 
  | 'home' 
  | 'google-maps' 
  | 'waze' 
  | 'baidu-map' 
  | 'spotify' 
  | 'ytmusic' 
  | 'device-music' 
  | 'phone-dial' 
  | 'phone-messages' 
  | 'settings';

export default function CarDashboard({
  connection,
  permissions,
  localTracks,
  callLogs,
  setCallLogs,
  messageThreads,
  setMessageThreads,
  route,
  setRoute,
  notifications,
  setNotifications,
  addLog,
  activeCall,
  setActiveCall
}: CarDashboardProps) {
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [showVoiceAssist, setShowVoiceAssist] = useState(false);
  const [isNotificationsGloballyOn, setIsNotificationsGloballyOn] = useState(true);
  const [currentTime, setCurrentTime] = useState('');

  // Ticking Car Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12; // 12-hour format
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 15000);
    return () => clearInterval(timer);
  }, []);

  // Sync Log update when tabs switch
  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    addLog(`System: Car Dashboard switched active focus viewport to [${tab.toUpperCase()}].`);
  };

  // Helper mock trigger for voice actions
  const handleVoiceAction = (action: string, parameter: string) => {
    setShowVoiceAssist(false);
    
    if (action === 'navigate') {
      // Pick random map provider and start navigation
      const mapApps: ActiveTab[] = ['google-maps', 'waze', 'baidu-map'];
      const searchMap = mapApps.includes(activeTab) ? activeTab : 'google-maps';
      setActiveTab(searchMap);
      setRoute({
        isNavigating: true,
        destination: parameter,
        eta: '11:20 AM',
        remainingTime: '24 min',
        distance: '12.6 mi',
        currentTurn: 'Drive straight onto Levin Highway Route 1',
        speedLimit: 60,
        speed: permissions.location ? 60 : 0,
        routes: [parameter]
      });
      addLog(`GPS Navigation: Voice Assist automated navigation to [${parameter}] via ${searchMap.toUpperCase()}.`);
    } else if (action === 'play_music') {
      // Open music and start playing
      const musicApps: ActiveTab[] = ['spotify', 'ytmusic', 'device-music'];
      const searchMusic = musicApps.includes(activeTab) ? activeTab : 'spotify';
      setActiveTab(searchMusic);
      addLog(`Media: Voice Assist scheduled playback search parameters for "${parameter}".`);
    } else if (action === 'dial_phone') {
      setActiveTab('phone-dial');
      if (permissions.phone) {
        setActiveCall({
          isCalling: true,
          name: parameter,
          phone: '+1 (555) 000-1122',
          isIncoming: false,
          timestamp: new Date().toLocaleTimeString(),
        });
        addLog(`Telephony: Voice Assist initiated dials to "${parameter}".`);
      }
    } else if (action === 'change_tab') {
      if (parameter.includes('settings')) {
        setActiveTab('settings');
      } else {
        setActiveTab('home');
      }
    } else if (action === 'text_reply') {
      setActiveTab('phone-messages');
      addLog(`Messaging: Voice Assist auto-typed reply thread: "${parameter}".`);
    }
  };

  const isCastingActive = connection.handshakeCompleted && connection.paired;

  return (
    <div id="car-dashboard-root" className="bg-[#080808] border border-white/5 rounded-[32px] md:rounded-[40px] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)] flex flex-col h-full w-full relative font-sans text-slate-200 aspect-[16/10]">
      
      {/* 1. TOP MAIN STATUS BAR (Levin HUD Indicators) */}
      <div className="bg-[#0b0b0b] px-6 py-2.5 border-b border-white/5 flex justify-between items-center text-xs text-slate-400 select-none flex-shrink-0 z-10">
        <div className="flex items-center gap-4">
          
          {/* Hardware Connection Indicators */}
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
            <Usb size={12} className={connection.usbConnected ? "text-emerald-400" : "text-slate-600"} />
            <span className="text-[9px] font-mono leading-none tracking-wider font-semibold">USB TETHER</span>
          </div>
          
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
            <Bluetooth size={12} className={connection.bluetoothConnected ? "text-blue-400" : "text-slate-600"} />
            <span className="text-[9px] font-mono leading-none tracking-wider font-semibold">CARLIFE BT</span>
          </div>

          {/* Active Casting handshake confirmation */}
          {isCastingActive ? (
            <span className="text-[9px] px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full font-semibold tracking-wider animate-pulse flex items-center gap-1">
              • BAIDU CARLIFE+ ACTIVE
            </span>
          ) : (
            <span className="text-[9px] px-2.5 py-1 bg-white/5 text-slate-500 rounded-full border border-white/5 font-semibold tracking-wider flex items-center gap-1">
              • UNPAIRED PHONE
            </span>
          )}

        </div>

        {/* Center Clock Widget */}
        <div className="flex items-center gap-1.5 font-bold font-mono text-slate-200">
          <Clock size={11} className="text-blue-400 animate-pulse" />
          <span>{currentTime || '10:46 AM'}</span>
        </div>

        {/* Right stats: signal, wifi, battery */}
        <div className="flex items-center gap-3 text-slate-400">
          <Signal size={12} className="text-slate-400" />
          <Wifi size={12} className="text-slate-400" />
          <span className="text-[10px] font-mono">LTE</span>
          <div className="flex items-center gap-1">
            <Battery size={13} className="text-slate-350" />
            <span className="text-[10px] font-mono leading-none">85%</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN LAYOUT CONTAINER: Left side menu drawer & Middle workspace viewport */}
      <div className="flex-1 flex overflow-hidden min-h-0 bg-[#080808] relative">
        
        {/* Left App Switcher Sidebar */}
        <div className="w-[85px] bg-[#0d0d0d] border-r border-white/5 flex flex-col justify-between items-center py-5 text-slate-500 select-none flex-shrink-0 z-25">
          
          {/* Top Launchers */}
          <div className="flex flex-col gap-4.5 w-full px-3">
            
            {/* Home bento */}
            <button
              id="launcher-home-btn"
              onClick={() => handleTabChange('home')}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                activeTab === 'home' 
                  ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] scale-105' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutGrid size={18} />
            </button>

            {/* Maps selector (defaults to google map) */}
            <button
              id="launcher-maps-btn"
              onClick={() => handleTabChange(activeTab.includes('map') || activeTab === 'waze' ? activeTab : 'google-maps')}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                activeTab.includes('map') || activeTab === 'waze'
                  ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-105' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Map size={18} />
            </button>

            {/* Music selector (defaults to spotify) */}
            <button
              id="launcher-music-btn"
              onClick={() => handleTabChange(activeTab.includes('music') || activeTab === 'spotify' || activeTab === 'ytmusic' ? activeTab : 'spotify')}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                activeTab.includes('music') || activeTab === 'spotify' || activeTab === 'ytmusic'
                  ? 'bg-[#ef4444] text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] scale-105' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Music size={18} />
            </button>

            {/* YouTube watch */}
            <button
              id="launcher-video-btn"
              onClick={() => handleTabChange('home')}
              className="p-3 rounded-2xl flex items-center justify-center transition-all text-slate-400 hover:text-white hover:bg-white/5"
            >
              {/* If already video, change status */}
              <div 
                id="yt-launcher-click-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabChange('ytmusic'); // YouTube player view
                }}
              >
                <Youtube size={18} className="text-slate-400 hover:text-red-500 transition-colors" />
              </div>
            </button>

            {/* Telephony Dial */}
            <button
              id="launcher-phone-btn"
              onClick={() => handleTabChange('phone-dial')}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                activeTab.includes('phone')
                  ? 'bg-cyan-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] scale-105' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Phone size={18} />
            </button>

          </div>

          {/* Bottom Launchers (Settings & Mic AI Assistant) */}
          <div className="flex flex-col gap-3.5 w-full px-3">
            
            {/* Setting gear */}
            <button
              id="launcher-settings-btn"
              onClick={() => handleTabChange('settings')}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                activeTab === 'settings' 
                  ? 'bg-zinc-700 text-white shadow-[0_0_15px_rgba(115,115,115,0.3)] scale-105' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings size={18} />
            </button>

            {/* Voice assist Mic */}
            <button
              id="launcher-voice-btn"
              onClick={() => {
                setShowVoiceAssist(true);
                addLog('System: Triggered AI Voice Assistant on display screen.');
              }}
              className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90 text-white rounded-2xl flex items-center justify-center transition-transform hover:scale-105 relative shadow-[0_0_15px_rgba(37,99,235,0.3)]"
            >
              <Mic size={18} />
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

          </div>

        </div>

        {/* Middle main viewport area */}
        <div className="flex-1 bg-[#080808] overflow-hidden relative p-4">
          
          {/* SAFEGUARD CHECK: IF NO DIRECT CASTING LINK IS ESTABLISHED */}
          {!isCastingActive ? (
            <div className="absolute inset-0 bg-neutral-950/95 flex flex-col items-center justify-center p-8 text-center z-15 select-none animate-fade-in">
              <div className="w-16 h-16 bg-neutral-900 border border-neutral-800 rounded-full flex items-center justify-center mb-4 text-cyan-400">
                <Usb size={32} className="animate-pulse" />
              </div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Toyota Levin CarLife+ Connection Required
              </h2>
              <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-8 leading-relaxed">
                Toyota Levin's display does not support native Android Auto. Establish mirroring by physically plugging your USB wire and pairing Bluetooth in the Android Companion app.
              </p>
              
              {/* Companion auto handshake demo */}
              <div className="p-3 bg-neutral-900 border border-neutral-800/85 rounded-2xl max-w-sm text-left">
                <span className="text-[10px] font-bold text-cyan-450 uppercase block mb-1">Pairing checklist:</span>
                <ul className="text-[10px] text-zinc-400 space-y-1">
                  <li className="flex items-center gap-1.5 font-mono">
                    <span className={connection.usbConnected ? "text-emerald-400" : "text-neutral-600"}>✔</span>
                    USB Wire: {connection.usbConnected ? "Connected" : "Disconnected (Plug in Companion)"}
                  </li>
                  <li className="flex items-center gap-1.5 font-mono">
                    <span className={connection.bluetoothConnected ? "text-emerald-400" : "text-neutral-600"}>✔</span>
                    Bluetooth: {connection.bluetoothConnected ? "Paired" : "Disconnected (Enable in Companion)"}
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            
            /* CASTING EMBED VIEWPORT IS SHOWN */
            <div className="h-full w-full relative">
              
              {/* A. HOME BENTO MENU PRESENTS IDLE */}
              {activeTab === 'home' && (
                <div className="h-full w-full grid grid-cols-2 gap-4 select-none animate-fade-in p-1">
                  
                  {/* Bento Box 1: Navigation miniature review */}
                  <div 
                    id="bento-maps-lnk"
                    onClick={() => handleTabChange('google-maps')}
                    className="bg-[#121212] hover:bg-[#161616] border border-white/5 hover:border-emerald-500/20 p-5 rounded-[24px] flex flex-col justify-between transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-lg group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl group-hover:bg-emerald-500/20 group-hover:text-emerald-300 transition-colors">
                        <Map size={18} />
                      </div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/5">Map Link</span>
                    </div>
                    <div>
                      {route.isNavigating ? (
                        <>
                          <span className="text-[10px] text-slate-400 block font-mono">Navigating to</span>
                          <span className="text-sm font-bold block text-white truncate mt-1">{route.destination}</span>
                          <span className="text-[10px] text-emerald-400 block truncate mt-1">{route.currentTurn}</span>
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] text-slate-500 block">Navigation Hub</span>
                          <span className="text-sm font-bold block text-white mt-1">Ready for departure</span>
                          <span className="text-[10px] text-slate-400 block mt-1">Tap to select in-app Google Maps, Waze, Baidu</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Bento Box 2: Music miniature widgets */}
                  <div 
                    id="bento-music-lnk"
                    onClick={() => handleTabChange('spotify')}
                    className="bg-[#121212] hover:bg-[#161616] border border-white/5 hover:border-red-500/20 p-5 rounded-[24px] flex flex-col justify-between transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-lg group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl group-hover:bg-red-500/20 group-hover:text-red-300 transition-colors">
                        <Music size={18} />
                      </div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/5">Audio Controller</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-mono">Media playback</span>
                      <span className="text-sm font-bold block text-white truncate mt-1">Spotify & Device Sync</span>
                      <span className="text-[10px] text-slate-500 block truncate mt-1">Tap to play music albums aloud</span>
                    </div>
                  </div>

                  {/* Bento Box 3: Quick dials dials shortcut links */}
                  <div 
                    id="bento-phone-lnk"
                    onClick={() => handleTabChange('phone-dial')}
                    className="bg-[#121212] hover:bg-[#161616] border border-white/5 hover:border-cyan-500/20 p-5 rounded-[24px] flex flex-col justify-between transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-lg group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-2xl group-hover:bg-cyan-500/20 group-hover:text-cyan-300 transition-colors">
                        <Phone size={18} />
                      </div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/5">Speed dial</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Levin Dialpad</span>
                      <span className="text-sm font-bold block text-white mt-1 font-sans">Handsfree sync active</span>
                      <span className="text-[10px] text-slate-500 block truncate mt-1">Access contacts, recent logs, dial list</span>
                    </div>
                  </div>

                  {/* Bento Box 4: Baidu CarLife info */}
                  <div 
                    id="bento-settings-lnk"
                    onClick={() => handleTabChange('settings')}
                    className="bg-[#121212] hover:bg-[#161616] border border-white/5 hover:border-zinc-500/20 p-5 rounded-[24px] flex flex-col justify-between transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-lg group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-2xl group-hover:bg-blue-500/20 group-hover:text-blue-300 transition-colors">
                        <Settings size={18} />
                      </div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/5">Tethers config</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Link configuration</span>
                      <span className="text-xs font-bold block text-white mt-1">Tether: {connection.connectionMode.toUpperCase()}优先</span>
                      <span className="text-[9px] text-slate-400 block font-mono mt-1">Serial port clock: {connection.baudRate} bps</span>
                    </div>
                  </div>

                </div>
              )}

              {/* B. MAPS ROUTER APPLICATIONS */}
              {(activeTab === 'google-maps' || activeTab === 'waze' || activeTab === 'baidu-map') && (
                <MapsWidget 
                  permissions={permissions}
                  route={route}
                  setRoute={setRoute}
                  addLog={addLog}
                  activeAppMode={activeTab}
                />
              )}

              {/* C. MUSIC MEDIA APPLICATIONS */}
              {(activeTab === 'spotify' || activeTab === 'ytmusic' || activeTab === 'device-music') && (
                <MusicWidget
                  permissions={permissions}
                  tracks={localTracks}
                  addLog={addLog}
                  activeAppMode={activeTab}
                />
              )}

              {/* D. PHONE OR TELEPHONY SYSTEM MODULES */}
              {(activeTab === 'phone-dial' || activeTab === 'phone-messages') && (
                <PhoneWidget
                  permissions={permissions}
                  callLogs={callLogs}
                  setCallLogs={setCallLogs}
                  messageThreads={messageThreads}
                  setMessageThreads={setMessageThreads}
                  activeCall={activeCall}
                  setActiveCall={setActiveCall}
                  addLog={addLog}
                  initialPhoneTab={activeTab === 'phone-dial' ? 'keypad' : 'messages'}
                />
              )}

              {/* E. RECEIVER OPTIONS CONFIGS */}
              {activeTab === 'settings' && (
                <SettingsWidget
                  connection={connection}
                  setConnection={setConnection}
                  permissions={permissions}
                  addLog={addLog}
                  isNotificationsGloballyOn={isNotificationsGloballyOn}
                  setIsNotificationsGloballyOn={setIsNotificationsGloballyOn}
                />
              )}

            </div>
          )}

        </div>

      </div>

      {/* 3. TOAST OVERLAY NOTIFICATIONS MANAGER (BANNERS) */}
      {isNotificationsGloballyOn && isCastingActive && (
        <NotificationsOverlay
          notifications={notifications}
          setNotifications={setNotifications}
          onOpenAppTab={handleTabChange}
          addLog={addLog}
          permissions={permissions}
        />
      )}

      {/* 4. CHAT VOICE ASSIST MODAL SCREEN OVERLAYS */}
      {showVoiceAssist && isCastingActive && (
        <VoiceAssistant
          onClose={() => setShowVoiceAssist(false)}
          onExecuteAction={handleVoiceAction}
          addLog={addLog}
          activeAppMode={activeTab}
        />
      )}

    </div>
  );
}
