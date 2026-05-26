/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sliders, 
  Bluetooth, 
  Usb, 
  Settings, 
  Info, 
  ShieldCheck, 
  RefreshCw,
  BellRing,
  MapPin
} from 'lucide-react';
import { ConnectionState, PermissionGrants } from '../../types';

interface SettingsWidgetProps {
  connection: ConnectionState;
  setConnection: React.Dispatch<React.SetStateAction<ConnectionState>>;
  permissions: PermissionGrants;
  addLog: (msg: string) => void;
  isNotificationsGloballyOn: boolean;
  setIsNotificationsGloballyOn: (val: boolean) => void;
}

export default function SettingsWidget({
  connection,
  setConnection,
  permissions,
  addLog,
  isNotificationsGloballyOn,
  setIsNotificationsGloballyOn
}: SettingsWidgetProps) {
  
  const handleTogglePriorityMode = (mode: 'bluetooth' | 'usb') => {
    setConnection(prev => ({
      ...prev,
      connectionMode: mode
    }));
    addLog(`Settings: Changed CarLife+ primary rendering prioritizer pipe to ${mode.toUpperCase()}.`);
  };

  const handleMonauralCycle = () => {
    const baudRates = [115200, 230400, 460851, 921600];
    const currentIdx = baudRates.indexOf(connection.baudRate);
    const nextBaud = baudRates[(currentIdx + 1) % baudRates.length];
    
    setConnection(prev => ({
      ...prev,
      baudRate: nextBaud
    }));
    addLog(`Settings: Reset Toyota serial port clock frequency to ${nextBaud} bits/sec.`);
  };

  return (
    <div id="settings-widget-root" className="h-full w-full bg-[#0d0d0d] rounded-[24px] overflow-hidden text-white flex flex-col p-4 border border-white/5 font-sans select-none">
      
      {/* 1. Header Navigation info */}
      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block border-b border-white/5 pb-1.5 mb-3 flex items-center gap-1">
        <Sliders size={12} className="text-cyan-400" /> Connection Preferences & Permits
      </span>

      <div className="flex-1 grid grid-cols-2 gap-4 overflow-y-auto pr-1">
        
        {/* Left column: Connection modes */}
        <div className="space-y-3 bg-black/40 p-3.5 rounded-xl border border-white/5 height-full">
          <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-normal">CarLife+ Ingress Settings</h3>
          
          <div className="space-y-2">
            <span className="text-[10px] text-zinc-500 block leading-tight">Define which connection channel handles primary H.264 video rendering:</span>
            
            {/* USB priority */}
            <button
              id="pri-mode-usb"
              onClick={() => handleTogglePriorityMode('usb')}
              className={`w-full flex items-center justify-between p-2 rounded-lg border text-xs text-left transition-all cursor-pointer ${
                connection.connectionMode === 'usb'
                  ? 'bg-white/10 border-cyan-500/30 text-white'
                  : 'bg-[#151515] hover:bg-[#1a1a1a] border-transparent text-neutral-400'
              }`}
            >
              <div className="truncate">
                <span className="font-semibold block text-[11px]">Physical USB (Highest framerate)</span>
                <span className="text-[9px] text-zinc-500 font-mono">Prioritizes USB cord mirror pipeline</span>
              </div>
              <Usb size={13} className={connection.connectionMode === 'usb' ? 'text-cyan-400' : 'text-neutral-600'} />
            </button>

            {/* Bluetooth priority */}
            <button
              id="pri-mode-bluetooth"
              onClick={() => handleTogglePriorityMode('bluetooth')}
              className={`w-full flex items-center justify-between p-2 rounded-lg border text-xs text-left transition-all cursor-pointer ${
                connection.connectionMode === 'bluetooth'
                  ? 'bg-white/10 border-cyan-500/30 text-white'
                  : 'bg-[#151515] hover:bg-[#1a1a1a] border-transparent text-zinc-400'
              }`}
            >
              <div className="truncate">
                <span className="font-semibold block text-[11px]">Wireless Bluetooth casting</span>
                <span className="text-[9px] text-zinc-500 font-mono">Prioritizes RF wireless link</span>
              </div>
              <Bluetooth size={13} className={connection.connectionMode === 'bluetooth' ? 'text-cyan-400' : 'text-neutral-600'} />
            </button>
          </div>

          {/* Toggle frequency */}
          <div className="flex justify-between items-center pt-2.5 border-t border-white/5">
            <div>
              <span className="text-[11px] font-semibold block">Serial Baudrate frequency</span>
              <span className="text-[9px] text-zinc-400 block font-mono">Current: {connection.baudRate} bps</span>
            </div>
            <button
              id="cycle-baudrate-btn"
              onClick={handleMonauralCycle}
              className="bg-white/5 hover:bg-white/10 px-2.5 py-1 text-[9px] font-mono hover:text-cyan-400 border border-white/5 rounded-lg flex items-center gap-1 transition-colors"
            >
              <RefreshCw size={9} /> Cycle
            </button>
          </div>

        </div>

        {/* Right column: Permits and System Info */}
        <div className="space-y-3 flex flex-col justify-between">
          
          <div className="bg-black/40 p-3.5 rounded-xl border border-white/5 space-y-2">
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-normal">Car System Toggles</h3>
            
            {/* Global Notification Banner Switch */}
            <div className="flex justify-between items-center py-1">
              <div>
                <span className="text-[11px] font-semibold block">Toast Panels Overlay</span>
                <span className="text-[9px] text-zinc-500">Allow incoming banner overlays</span>
              </div>
              <button
                id="global-notif-switch"
                onClick={() => {
                  setIsNotificationsGloballyOn(!isNotificationsGloballyOn);
                  addLog(`Settings: Notification banner display set to ${!isNotificationsGloballyOn ? 'ON' : 'OFF'}.`);
                }}
                className={`px-2 py-0.5 text-[9px] font-bold rounded border transition-colors ${
                  isNotificationsGloballyOn 
                    ? 'bg-teal-500/10 border-teal-500/20 text-teal-400' 
                    : 'bg-white/5 border-white/5 text-neutral-500'
                }`}
              >
                {isNotificationsGloballyOn ? 'ACTIVE' : 'MUTE'}
              </button>
            </div>

            {/* Simulated Permits check indicators */}
            <div className="border-t border-white/5 pt-2 space-y-1.5 text-[10px] text-zinc-400">
              <span className="font-semibold text-zinc-500 block">Companion Synced Permissions:</span>
              <div className="grid grid-cols-2 gap-1 font-mono text-[9px]">
                <div className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${permissions.music ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <span>Music Files</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${permissions.messages ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <span>Messages</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${permissions.phone ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <span>Telephony</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${permissions.location ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <span>GPS Loc</span>
                </div>
              </div>
            </div>

          </div>

          {/* Core Levin Receiver specs */}
          <div className="bg-black/20 p-3 rounded-xl border border-white/5 text-[10px] text-zinc-500 leading-snug flex items-start gap-2 select-none">
            <Info size={14} className="text-zinc-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-zinc-400">Levin CarLife+ Client Specs:</span>
              <span>Model ID: Toyota LEVIN v2026.1<br/>Handshake ID: CN-TOYOTA-BAIDU-CARLIFE-PLUS<br/>Host Link: Dual Channel BT-Audio & cast display</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
