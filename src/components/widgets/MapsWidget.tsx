/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  Map, 
  Compass, 
  Search, 
  MapPin, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowUpLeft, 
  ArrowUp,
  Clock, 
  X,
  Play,
  RotateCcw
} from 'lucide-react';
import { RouteState, PermissionGrants } from '../../types';
import { SUGGESTED_DESTINATIONS } from '../../mockData';

interface MapsWidgetProps {
  permissions: PermissionGrants;
  route: RouteState;
  setRoute: React.Dispatch<React.SetStateAction<RouteState>>;
  addLog: (msg: string) => void;
  activeAppMode: string; // 'google-maps' | 'waze' | 'baidu-map'
}

export default function MapsWidget({
  permissions,
  route,
  setRoute,
  addLog,
  activeAppMode
}: MapsWidgetProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [roadProgress, setRoadProgress] = useState(0);
  const [hazardAlert, setHazardAlert] = useState<string | null>(null);

  // Fluctuating Speed & Progress timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (route.isNavigating) {
      interval = setInterval(() => {
        // Change progress on the map SVG path
        setRoadProgress((prev) => (prev >= 100 ? 0 : prev + 1.2));
        
        // Randomly fluctuate car speed
        const speedDelta = Math.sin(Date.now() / 2000) * 4;
        const targetSpeed = Math.round(65 + speedDelta);

        setRoute(prev => ({
          ...prev,
          speed: permissions.location ? targetSpeed : 0
        }));

        // Waze-specific hazard generation for realism
        if (activeAppMode === 'waze' && Math.random() < 0.04 && !hazardAlert) {
          const hazards = ['Pothole reported in 500m', 'Speed camera trap ahead', 'Road construction - Left Lane Closed'];
          const randomHazard = hazards[Math.floor(Math.random() * hazards.length)];
          setHazardAlert(randomHazard);
          addLog(`Waze Hazard Warning: ${randomHazard}`);
        }
      }, 1000);
    } else {
      setRoadProgress(0);
      setRoute(prev => ({ ...prev, speed: 0 }));
    }
    return () => clearInterval(interval);
  }, [route.isNavigating, permissions.location, activeAppMode]);

  const handleStartNavigation = (destName: string, destAddr: string) => {
    setRoute({
      isNavigating: true,
      destination: destName,
      eta: '11:15 AM',
      remainingTime: '28 min',
      distance: '18.4 mi',
      currentTurn: 'In 300ft, turn left onto Grand Avenue',
      speedLimit: 65,
      speed: permissions.location ? 65 : 0,
      routes: [destAddr],
    });
    setSearchQuery(destName);
    setShowDropdown(false);
    addLog(`GPS Navigation: Initiated route calculations to "${destName}" via ${activeAppMode.toUpperCase()}.`);
  };

  const cancelNavigation = () => {
    setRoute({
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
    setSearchQuery('');
    setHazardAlert(null);
    addLog(`GPS Navigation: Route terminated by user gesture.`);
  };

  // Maps theme settings based on selected map provider
  const getMapTheme = () => {
    switch (activeAppMode) {
      case 'waze':
        return {
          bg: 'bg-slate-900',
          gridLine: 'stroke-slate-800',
          land: 'fill-slate-950',
          roadColor: '#818cf8', // indigo
          carColor: '#6366f1',
          branding: 'text-purple-400 font-bold',
          badgeColor: 'bg-indigo-600',
        };
      case 'baidu-map':
        return {
          bg: 'bg-zinc-950',
          gridLine: 'stroke-teal-950',
          land: 'fill-zinc-900',
          roadColor: '#06b6d4', // cyan
          carColor: '#0891b2',
          branding: 'text-cyan-400 font-medium',
          badgeColor: 'bg-cyan-600',
        };
      case 'google-maps':
      default:
        return {
          bg: 'bg-[#1c1d1f]',
          gridLine: 'stroke-zinc-800',
          land: 'fill-[#121314]',
          roadColor: '#10b981', // emerald Green
          carColor: '#34d399',
          branding: 'text-emerald-400 font-semibold',
          badgeColor: 'bg-emerald-600',
        };
    }
  };

  const theme = getMapTheme();

  return (
    <div id="maps-widget-root" className="h-full w-full relative flex flex-col bg-[#0d0d0d] rounded-[24px] overflow-hidden text-white border border-white/5">
      
      {/* 1. Header Navigation controller */}
      <div className="absolute top-3 left-3 right-3 z-20 flex gap-2 items-center">
        {/* Search bar wrapper */}
        <div className="relative flex-1">
          <div className="bg-black/70 border border-white/5 rounded-full flex items-center px-4 py-2.5 shadow-xl backdrop-blur-md">
            <Search size={14} className="text-zinc-400 mr-2 flex-shrink-0" />
            <input
              type="text"
              placeholder={`Search in ${activeAppMode === 'waze' ? 'Waze' : activeAppMode === 'baidu-map' ? 'Baidu Map' : 'Google Maps'}...`}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="bg-transparent border-0 text-xs text-white focus:outline-none focus:ring-0 w-full placeholder-zinc-500"
            />
            {searchQuery && (
              <button onClick={cancelNavigation} className="text-zinc-400 hover:text-white p-1 ml-1.5 rounded-full hover:bg-neutral-850 transition-colors">
                <X size={12} />
              </button>
            )}
          </div>

          {/* Suggested Dropdown results */}
          {showDropdown && (
            <div id="search-dropdown-box" className="absolute top-12 left-0 right-0 bg-[#0d0d0d] border border-white/5 rounded-2xl shadow-2xl p-2.5 z-30 max-h-52 overflow-y-auto backdrop-blur-lg">
              <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/5">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Suggested Locations</span>
                <button onClick={() => setShowDropdown(false)} className="text-[10px] text-zinc-500 hover:text-white">Close</button>
              </div>
              {SUGGESTED_DESTINATIONS.map((loc) => (
                <button
                  id={`dest-select-${loc.name.split(' ')[0]}`}
                  key={loc.name}
                  onClick={() => handleStartNavigation(loc.name, loc.address)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/5 rounded-xl transition-colors group"
                >
                  <MapPin size={13} className="text-zinc-500 group-hover:text-blue-400" />
                  <div className="truncate">
                    <span className="text-xs font-semibold block text-zinc-200 group-hover:text-white">{loc.name}</span>
                    <span className="text-[10px] text-zinc-400 truncate block">{loc.address}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Map Branding Badge */}
        <div className={`px-4 py-2 bg-[#0c0c0c] border border-white/5 rounded-full flex items-center gap-1.5 text-[11px] shadow-xl backdrop-blur-md ${theme.branding}`}>
          <Map size={12} />
          <span className="capitalize">{activeAppMode.replace('-', ' ')}</span>
        </div>
      </div>

      {/* 2. Visual Canvas Navigation background */}
      <div className={`flex-1 ${theme.bg} relative overflow-hidden select-none`}>
        {/* SVG stylized street map */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {/* Grid lines patterns */}
          <line x1="0" y1="100" x2="1000" y2="100" className={theme.gridLine} strokeWidth="1" />
          <line x1="0" y1="200" x2="1000" y2="200" className={theme.gridLine} strokeWidth="1" />
          <line x1="0" y1="300" x2="1000" y2="300" className={theme.gridLine} strokeWidth="1" />
          <line x1="150" y1="0" x2="150" y2="500" className={theme.gridLine} strokeWidth="1" />
          <line x1="300" y1="0" x2="300" y2="500" className={theme.gridLine} strokeWidth="1" />
          <line x1="450" y1="0" x2="450" y2="500" className={theme.gridLine} strokeWidth="1" />

          {/* Map Land features (blocks) */}
          <rect x="20" y="50" width="100" height="80" rx="6" className={theme.land} />
          <rect x="180" y="30" width="100" height="120" rx="6" className={theme.land} />
          <rect x="340" y="60" width="90" height="100" rx="6" className={theme.land} />
          <rect x="25" y="220" width="220" height="110" rx="6" className={theme.land} />
          <rect x="280" y="240" width="160" height="90" rx="6" className={theme.land} />

          {/* Secondary gray streets */}
          <path d="M 0,150 Q 150,150 150,0" fill="none" stroke="#2a2b2d" strokeWidth="24" />
          <path d="M 150,500 L 150,150 L 500,150" fill="none" stroke="#2a2b2d" strokeWidth="24" />
          <path d="M 300,0 L 300,500" fill="none" stroke="#2a2b2d" strokeWidth="16" />

          {/* Active Primary GPS Route Path Polyline */}
          {route.isNavigating && (
            <>
              {/* Route line shadow (glow) */}
              <path 
                d="M 50,450 L 150,300 Q 150,150 300,150 L 450,220" 
                fill="none" 
                stroke={`${theme.roadColor}22`} 
                strokeWidth="20" 
                strokeLinecap="round"
              />
              {/* Actual route path */}
              <path 
                id="active-nav-route-path"
                d="M 50,450 L 150,300 Q 150,150 300,150 L 450,220" 
                fill="none" 
                stroke={theme.roadColor} 
                strokeWidth="10" 
                strokeLinecap="round"
                strokeDasharray="8 4"
              />

              {/* Destination pin coordinates */}
              <circle cx="450" cy="220" r="16" fill={`${theme.roadColor}33`} className="animate-ping" />
              <circle cx="450" cy="220" r="5" fill="#f43f5e" />

              {/* Interactive Driving car marker indicator along path (Simulated by calculating coordinate offsets via roadProgress) */}
              {(() => {
                // Approximate coordinate interpolation
                let carX = 50;
                let carY = 450;
                
                if (roadProgress < 30) {
                  const factor = roadProgress / 30;
                  carX = 50 + (150 - 50) * factor;
                  carY = 450 + (300 - 450) * factor;
                } else if (roadProgress < 70) {
                  const factor = (roadProgress - 30) / 40;
                  // Quadratic curve approximation
                  carX = 150 + (300 - 150) * factor;
                  carY = 300 - 150 * Math.sin(factor * Math.PI / 2);
                } else {
                  const factor = (roadProgress - 70) / 30;
                  carX = 300 + (450 - 300) * factor;
                  carY = 150 + (220 - 150) * factor;
                }

                return (
                  <g transform={`translate(${carX}, ${carY})`}>
                    <circle cx="0" cy="0" r="12" fill={`${theme.carColor}55`} className="animate-pulse" />
                    <circle cx="0" cy="0" r="8" fill={theme.carColor} stroke="#ffffff" strokeWidth="2" />
                    <polygon points="0,-4 -3,3 3,3" fill="#ffffff" transform="rotate(45)" />
                  </g>
                );
              })()}
            </>
          )}
        </svg>

        {/* Local Time Coordinates overlay */}
        <div className="absolute top-20 right-3 flex flex-col gap-1.5">
          <div className="bg-neutral-950/80 p-2 border border-neutral-800 rounded-lg backdrop-blur flex items-center gap-1 text-[10px] text-zinc-400 font-mono">
            <Compass size={11} className="text-cyan-400 animate-spin-slow" />
            <span>37.7749° N, 122.4194° W</span>
          </div>

          {/* Hazard Alarm Popup for Waze */}
          {hazardAlert && (
            <div className="bg-rose-950/95 border border-rose-800 text-rose-200 text-[10px] px-3 py-2 rounded-lg flex items-center gap-2 shadow-2xl animate-bounce backdrop-blur max-w-[200px]">
              <AlertTriangle size={14} className="text-rose-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="font-semibold block leading-tight">Waze Traffic Alert</span>
                <span className="truncate block text-rose-300 font-mono mt-0.5">{hazardAlert}</span>
              </div>
              <button onClick={() => setHazardAlert(null)} className="text-rose-400 hover:text-white font-bold ml-1">×</button>
            </div>
          )}
        </div>

        {/* GPS Disconnect / Permission Denied warning */}
        {!permissions.location && (
          <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center p-6 text-center z-10">
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-full mb-3 text-cyan-400">
              <Compass size={28} className="animate-pulse" />
            </div>
            <h3 className="text-sm font-semibold text-white">Levin GPS Tether Offline</h3>
            <p className="text-xs text-zinc-500 max-w-xs mt-1">
              Location Services Permission is disabled in settings. Enable GPS on your Android companion app to mirror coordinates.
            </p>
          </div>
        )}

        {/* 3. Bottom left: Speedometer widget */}
        {permissions.location && (
          <div className="absolute bottom-3 left-3 bg-[#0d0d0d]/90 border border-white/10 rounded-2xl p-3 flex items-center gap-3 shadow-xl backdrop-blur">
            <div className="text-center">
              <span className="text-lg font-extrabold text-white block font-mono">
                {route.isNavigating ? route.speed : '0'}
              </span>
              <span className="text-[9px] text-zinc-500 uppercase font-mono block tracking-wider">KM/H</span>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="w-7 h-7 bg-red-600 rounded-full border-2 border-white flex items-center justify-center font-bold text-white text-[10px] font-mono leading-none">
                {route.isNavigating ? route.speedLimit : '60'}
              </div>
              <span className="text-[8px] text-zinc-500 mt-1 block uppercase font-mono tracking-wide">LIMIT</span>
            </div>
          </div>
        )}

        {/* 4. Bottom Center: Suggested Target Prompts (when idle) */}
        {!route.isNavigating && permissions.location && (
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-[#0c0c0c]/95 border border-white/10 p-2.5 rounded-full flex gap-2 shadow-2xl items-center whitespace-nowrap overflow-x-auto max-w-[90%] scrollbar-none backdrop-blur select-none">
            <span className="text-[9px] text-zinc-400 font-bold uppercase ml-2 mr-1">Quick Nav:</span>
            {SUGGESTED_DESTINATIONS.slice(0, 3).map((loc) => (
              <button
                id={`quick-nav-${loc.name.split(' ')[0]}`}
                key={loc.name}
                onClick={() => handleStartNavigation(loc.name, loc.address)}
                className="bg-white/5 hover:bg-white/10 border border-white/5 px-3 py-1.5 rounded-full text-[10px] font-medium transition-colors text-zinc-300 hover:text-white flex items-center gap-1"
              >
                <MapPin size={10} className="text-zinc-500" />
                {loc.name.replace(/[^a-zA-Z]/g, '')}
              </button>
            ))}
          </div>
        )}

        {/* 5. Center overlay: Active HUD Navigation Panels */}
        {route.isNavigating && permissions.location && (
          <div className="absolute bottom-3 right-3 left-[140px] bg-black/85 border border-white/10 rounded-2xl p-3 shadow-2xl backdrop-blur flex items-center justify-between select-none">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${theme.badgeColor} text-white flex-shrink-0`}>
                <ArrowUpLeft size={18} className="animate-pulse" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold block text-zinc-200 truncate">{route.destination}</span>
                <span className="text-[10px] text-cyan-400 font-medium block truncate mt-0.5">{route.currentTurn}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-right">
              <div>
                <span className="text-xs font-extrabold text-[#10b981] block font-mono">{route.remainingTime}</span>
                <span className="text-[9px] text-zinc-500 block font-mono mt-0.5">{route.distance} • ETA {route.eta}</span>
              </div>
              <button
                id="stop-navigation-btn"
                onClick={cancelNavigation}
                className="bg-white/10 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 p-2 rounded-xl transition-colors border border-white/5 hover:border-rose-500/30"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
