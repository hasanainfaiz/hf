/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  ListMusic, 
  Database,
  Music,
  Heart,
  Repeat,
  Shuffle,
  Disc,
  ArrowRightLeft
} from 'lucide-react';
import { Track, MusicSource, PermissionGrants } from '../../types';

interface MusicWidgetProps {
  permissions: PermissionGrants;
  tracks: Track[];
  addLog: (msg: string) => void;
  activeAppMode: string; // 'spotify' | 'ytmusic' | 'device-music'
}

export default function MusicWidget({
  permissions,
  tracks,
  addLog,
  activeAppMode
}: MusicWidgetProps) {
  // Convert mode to source
  const sourceMode = activeAppMode === 'spotify' 
    ? 'spotify' 
    : activeAppMode === 'ytmusic' 
      ? 'ytmusic' 
      : 'device' as MusicSource;

  const filteredTracks = tracks.filter(t => t.source === sourceMode);

  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isRepeated, setIsRepeated] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  // Active track object
  const activeTrack: Track | undefined = filteredTracks[activeTrackIndex] || tracks[0];

  // Track timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && activeTrack) {
      interval = setInterval(() => {
        setElapsed((prev) => {
          if (prev >= activeTrack.duration) {
            handleNextTrack();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeTrackIndex, activeTrack]);

  // Restart progress when track changes
  useEffect(() => {
    setElapsed(0);
  }, [activeTrackIndex, activeAppMode]);

  const togglePlayback = () => {
    if (!activeTrack) return;
    setIsPlaying(prev => !prev);
    addLog(`Media System: Music playback ${!isPlaying ? 'RESUMED' : 'PAUSED'} for "${activeTrack.title}".`);
  };

  const handleNextTrack = () => {
    if (filteredTracks.length === 0) return;
    setIsPlaying(true);
    if (isShuffled) {
      const randIdx = Math.floor(Math.random() * filteredTracks.length);
      setActiveTrackIndex(randIdx);
    } else {
      setActiveTrackIndex((prev) => (prev + 1) % filteredTracks.length);
    }
    setElapsed(0);
  };

  const handlePrevTrack = () => {
    if (filteredTracks.length === 0) return;
    setIsPlaying(true);
    setActiveTrackIndex((prev) => (prev - 1 + filteredTracks.length) % filteredTracks.length);
    setElapsed(0);
  };

  const handleProgressSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setElapsed(value);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Get color branding based on music source mode
  const getBranding = () => {
    switch (sourceMode) {
      case 'spotify':
        return {
          color: 'text-[#1db954]',
          accent: 'bg-[#1db954]',
          border: 'border-[#1db954]/25',
          glow: 'from-[#1db954]/20',
          logoAndName: 'Spotify Pro Active',
        };
      case 'ytmusic':
        return {
          color: 'text-red-500',
          accent: 'bg-red-600',
          border: 'border-red-900/25',
          glow: 'from-red-900/20',
          logoAndName: 'YouTube Music Sync',
        };
      case 'device':
      default:
        return {
          color: 'text-cyan-400',
          accent: 'bg-cyan-600',
          border: 'border-cyan-900/25',
          glow: 'from-cyan-900/10',
          logoAndName: 'Levin Audio Sync',
        };
    }
  };

  const brand = getBranding();

  // Handle case where local tracks metadata sync is turned off in permissions
  const isDeviceSyncRestricted = sourceMode === 'device' && !permissions.music;

  return (
    <div id="music-widget-root" className="h-full w-full bg-[#0d0d0d] rounded-[24px] overflow-hidden text-white flex flex-col relative border border-white/5">
      
      {/* 1. Header with branding and source logs */}
      <div className="bg-black/40 px-5 py-3 border-b border-white/5 flex justify-between items-center z-10 select-none">
        <div className="flex items-center gap-2">
          <Disc size={15} className={`${brand.color} ${isPlaying ? 'animate-spin' : ''}`} />
          <span className="text-xs font-semibold tracking-wide text-zinc-300">
            {brand.logoAndName}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            id="toggle-queue-btn"
            onClick={() => setShowQueue(!showQueue)}
            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
              showQueue 
                ? 'bg-white/10 border-white/20 text-white' 
                : 'bg-transparent border-white/5 text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ListMusic size={13} />
            Playlist
          </button>
        </div>
      </div>

      {/* Synchronous playlist locked warning */}
      {isDeviceSyncRestricted ? (
        <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center p-6 text-center z-20">
          <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-full mb-3 text-cyan-400">
            <Database size={28} className="animate-pulse" />
          </div>
          <h3 className="text-sm font-semibold text-white">Local Music Access Revoked</h3>
          <p className="text-xs text-zinc-500 max-w-xs mt-1">
            The Toyota Levin Baidu CarLife+ engine is blocked from reading the internal smartphone index. Authorize "Local Music Library" on your Android Companion.
          </p>
        </div>
      ) : activeTrack ? (

        <div className={`flex-1 flex bg-gradient-to-b ${brand.glow} to-neutral-950 p-6 relative select-none`}>
          
          {/* Main layout split (Left: Artwork, Right: Player controls) */}
          <div className="flex-1 flex gap-6 items-center">
            
            {/* Ambient Artwork with rotation and spin on active playback */}
            <div className="relative w-36 h-36 flex-shrink-0 group">
              <div className={`absolute inset-0 rounded-full bg-gradient-to-tr from-black via-zinc-800 to-zinc-950 flex items-center justify-center border-4 border-neutral-800/80 shadow-2xl ${isPlaying ? 'animate-spin-slow' : ''}`}>
                <img 
                  src={activeTrack.artworkUrl} 
                  alt={activeTrack.title} 
                  className="w-20 h-20 rounded-full object-cover border border-neutral-800 animate-pulse" 
                />
                {/* Vinyl record custom graphic grooves */}
                <div className="absolute inset-0 rounded-full border-2 border-dashed border-zinc-700/20" />
                <div className="absolute inset-4 rounded-full border border-dashed border-zinc-800/40" />
                <div className="absolute inset-8 rounded-full border border-zinc-900/60" />
                <div className="w-4 h-4 rounded-full bg-neutral-900 absolute flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-950" />
                </div>
              </div>
            </div>

            {/* Title, Artist and playback sliders */}
            <div className="flex-1 flex flex-col justify-between h-36">
              <div>
                <div className="flex items-center justify-between">
                  <div className="truncate pr-4 max-w-[200px]">
                    <h2 className="text-sm font-bold block text-white truncate">{activeTrack.title}</h2>
                    <p className="text-xs text-zinc-400 truncate mt-1">{activeTrack.artist} — <span className="text-[10px] text-zinc-500">{activeTrack.album}</span></p>
                  </div>
                  <button 
                    id="like-track-btn"
                    onClick={() => setIsLiked(!isLiked)} 
                    className={`transition-colors p-1 ${isLiked ? 'text-rose-500' : 'text-zinc-500 hover:text-white'}`}
                  >
                    <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                {/* Simulated Audio beats waveform visualization */}
                <div className="flex items-end gap-0.5 h-4 mt-3 select-none">
                  {[...Array(24)].map((_, i) => {
                    const animationSecs = 0.5 + Math.sin(i) * 0.3;
                    return (
                      <div 
                        key={i} 
                        className={`w-1 rounded-sm ${brand.accent} transition-all`} 
                        style={{
                          height: isPlaying ? '100%' : '15%',
                          transform: isPlaying ? `scaleY(${0.1 + Math.abs(Math.sin((elapsed * 2) + i * 0.4))})` : 'none',
                          transformOrigin: 'bottom',
                          animation: isPlaying ? `pulse ${animationSecs}s infinite alternate` : 'none'
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Progress Seek bar */}
              <div className="space-y-1">
                <input
                  type="range"
                  min="0"
                  max={activeTrack ? activeTrack.duration : 100}
                  value={elapsed}
                  onChange={handleProgressSeek}
                  className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none focus:ring-0"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                  <span>{formatTime(elapsed)}</span>
                  <span>-{formatTime((activeTrack?.duration || 0) - elapsed)}</span>
                </div>
              </div>

            </div>

          </div>

          {/* Controls Panel (Media commands) */}
          <div className="w-[180px] flex flex-col justify-between border-l border-white/5 pl-6 h-36">
            
            {/* Quick Actions (Shuffle, Repeat, Volume Toggle) */}
            <div className="flex gap-4 justify-center items-center">
              <button 
                id="shuffle-btn"
                onClick={() => setIsShuffled(!isShuffled)} 
                className={`p-1.5 rounded-lg border transition-colors ${isShuffled ? 'text-teal-450 border-teal-500/30 bg-teal-500/10' : 'text-zinc-500 hover:text-white border-transparent'}`}
              >
                <Shuffle size={12} />
              </button>
              
              <button 
                id="repeat-btn"
                onClick={() => setIsRepeated(!isRepeated)} 
                className={`p-1.5 rounded-lg border transition-colors ${isRepeated ? 'text-teal-450 border-teal-500/30 bg-teal-500/10' : 'text-zinc-500 hover:text-white border-transparent'}`}
              >
                <Repeat size={12} />
              </button>

              <div className="w-px h-4 bg-white/5" />

              <button 
                id="mute-volume-btn"
                onClick={() => setIsMuted(!isMuted)} 
                className="text-zinc-400 hover:text-white p-1"
              >
                {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>

            {/* Play commands cluster */}
            <div className="flex gap-4 items-center justify-center">
              <button 
                id="music-prev-btn"
                onClick={handlePrevTrack} 
                className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                disabled={filteredTracks.length === 0}
              >
                <SkipBack size={18} />
              </button>

              <button 
                id="music-play-btn"
                onClick={togglePlayback} 
                className={`p-3 text-black rounded-full transition-transform hover:scale-105 shadow-xl ${brand.accent}`}
              >
                {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              </button>

              <button 
                id="music-next-btn"
                onClick={handleNextTrack} 
                className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                disabled={filteredTracks.length === 0}
              >
                <SkipForward size={18} />
              </button>
            </div>

            {/* Speaker Volume range adjusting */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Volume2 size={11} className="text-zinc-500" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseInt(e.target.value));
                    setIsMuted(false);
                  }}
                  className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-cyan-550"
                />
                <span className="text-[9px] font-mono text-zinc-500 w-5 text-right">{isMuted ? 0 : volume}%</span>
              </div>
            </div>

          </div>

          {/* Sliding Queue Panel (Playlist selection list overlay) */}
          {showQueue && (
            <div id="lyrics-playlist-box" className="absolute inset-y-0 right-0 w-[45%] bg-[#0a0a0a]/95 border-l border-white/5 p-4 overflow-y-auto z-10 shadow-2xl backdrop-blur-md flex flex-col">
              <div className="flex justify-between items-center pb-2 border-b border-white/5 mb-3 flex-shrink-0">
                <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1">
                  <ListMusic size={12} className="text-cyan-450" /> Queue list
                </span>
                <button 
                  onClick={() => setShowQueue(false)} 
                  className="text-xs text-zinc-400 hover:text-white bg-white/5 px-2 py-0.5 rounded border border-white/5"
                >
                  Close
                </button>
              </div>
              <div className="flex-1 space-y-1 overflow-y-auto pr-1">
                {filteredTracks.map((item, idx) => (
                  <button
                    id={`queue-track-${item.id}`}
                    key={item.id}
                    onClick={() => {
                      setActiveTrackIndex(idx);
                      setIsPlaying(true);
                      setElapsed(0);
                    }}
                    className={`w-full flex items-center gap-2.5 p-1.5 rounded-xl text-left border transition-all ${
                      idx === activeTrackIndex 
                        ? 'bg-white/5 border-white/10 text-white' 
                        : 'bg-transparent border-transparent hover:bg-white/5 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <img src={item.artworkUrl} alt={item.title} className="w-8 h-8 rounded object-cover" />
                    <div className="truncate flex-1">
                      <span className={`text-[11px] font-semibold block truncate ${idx === activeTrackIndex ? 'text-cyan-400' : 'text-zinc-200'}`}>{item.title}</span>
                      <span className="text-[9px] text-zinc-500 truncate block">{item.artist}</span>
                    </div>
                    {idx === activeTrackIndex && isPlaying && (
                      <div className="flex gap-0.5 items-end h-2 flex-shrink-0">
                        <div className="w-0.5 h-full bg-cyan-400 animate-pulse" />
                        <div className="w-0.5 h-1/2 bg-cyan-400 animate-pulse" />
                        <div className="w-0.5 h-3/4 bg-cyan-400 animate-pulse" />
                      </div>
                    )}
                  </button>
                ))}
                {filteredTracks.length === 0 && (
                  <div className="text-center py-8 text-xs text-zinc-500 font-mono">
                    No sync files detected.
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center text-zinc-500 select-none">
          <Music size={24} className="animate-pulse mb-2 text-zinc-600" />
          <span className="text-xs font-mono">No Active tracks sync'd</span>
        </div>
      )}

    </div>
  );
}
