/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Youtube, 
  Search, 
  Play, 
  Tv, 
  ChevronLeft, 
  Eye, 
  Clock, 
  Sparkles, 
  Volume2, 
  Sliders,
  Maximize2
} from 'lucide-react';
import { VideoItem, PermissionGrants } from '../../types';
import { MOCK_VIDEOS } from '../../mockData';

interface VideoWidgetProps {
  permissions: PermissionGrants;
  addLog: (msg: string) => void;
}

export default function VideoWidget({
  permissions,
  addLog
}: VideoWidgetProps) {
  const [videosList, setVideosList] = useState<VideoItem[]>(MOCK_VIDEOS);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [simPlayProgress, setSimPlayProgress] = useState(30);
  const [simIsPlaying, setSimIsPlaying] = useState(true);
  const [useIframe, setUseIframe] = useState(false); // Defensively default to gorgeous Cinema Simulator, let user toggle live iFrame!

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) {
      setVideosList(MOCK_VIDEOS);
      return;
    }
    const filtered = MOCK_VIDEOS.filter(v => 
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.channel.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setVideosList(filtered);
    addLog(`Video System: Queried video index for "${searchQuery}". Found ${filtered.length} matches.`);
  };

  const selectVideo = (video: VideoItem) => {
    setActiveVideo(video);
    setSimPlayProgress(5);
    setSimIsPlaying(true);
    addLog(`Video System: Opened YouTube stream "${video.title}".`);
  };

  const closePlayer = () => {
    setActiveVideo(null);
    addLog(`Video System: Closed active video. Returned to YouTube index.`);
  };

  return (
    <div id="video-widget-root" className="h-full w-full bg-neutral-900 rounded-2xl overflow-hidden text-white flex flex-col border border-[#1f1f1f]">
      
      {/* 1. Header with search address */}
      <div className="bg-neutral-950 px-5 py-3 border-b border-neutral-800 flex justify-between items-center z-10 select-none">
        <div className="flex items-center gap-2">
          <Youtube className="text-[#ff0000] drop-shadow-[0_0_4px_rgba(239,68,68,0.4)]" size={17} />
          <span className="text-xs font-bold tracking-wide text-zinc-300">
            YouTube Levin player
          </span>
        </div>

        {/* Search Field */}
        {!activeVideo && (
          <form onSubmit={handleSearch} className="flex-1 max-w-xs mx-6">
            <div className="bg-neutral-900 border border-neutral-800 rounded-full flex items-center px-3 py-1.5 focus-within:border-red-900">
              <Search size={12} className="text-zinc-500 mr-2" />
              <input
                type="text"
                placeholder="Search YouTube..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-0 text-xs text-white focus:outline-none focus:ring-0 w-full p-0 leading-none placeholder-zinc-600"
              />
              <button type="submit" className="hidden" />
            </div>
          </form>
        )}

        <div className="flex items-center gap-2">
          {activeVideo && (
            <button
              id="close-yt-player-btn"
              onClick={closePlayer}
              className="px-3 py-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-zinc-300 rounded-full text-[10px] font-semibold flex items-center gap-1 transition-colors"
            >
              <ChevronLeft size={11} /> Dashboard
            </button>
          )}
        </div>
      </div>

      {/* 2. Embedded Video player or video carousel feed */}
      <div className="flex-1 bg-neutral-950 overflow-y-auto">
        {activeVideo ? (
          /* ACTIVE VIDEO THEATER MODE */
          <div className="h-full flex flex-col select-none relative bg-black">
            
            {/* Player Main Frame */}
            <div className="flex-1 flex justify-center items-center relative group">
              {useIframe ? (
                /* Live Embedded YouTube iFrame */
                <iframe
                  id="yt-embed-iframe"
                  width="100%"
                  height="100%"
                  src={`${activeVideo.videoUrl}?autoplay=1`}
                  title={activeVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              ) : (
                /* Beautiful High-Fidelity Cinema Screen Simulation with Unsplash images */
                <div className="absolute inset-0 w-full h-full relative overflow-hidden flex items-center justify-center bg-zinc-950">
                  <img 
                    src={activeVideo.thumbnailUrl} 
                    alt={activeVideo.title} 
                    className="absolute inset-0 w-full h-full object-cover opacity-30 select-none blur-md scale-105" 
                  />
                  <div className="z-10 shadow-2xl rounded-2xl border border-neutral-800/80 overflow-hidden max-w-md w-full aspect-video bg-neutral-900/40 relative flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                    <img 
                      src={activeVideo.thumbnailUrl} 
                      alt={activeVideo.title} 
                      className="w-full h-full object-cover" 
                    />
                    
                    {/* Simulated play state center emblem */}
                    <div className="absolute inset-0 bg-neutral-950/40 flex items-center justify-center">
                      <button 
                        onClick={() => setSimIsPlaying(!simIsPlaying)} 
                        className="bg-neutral-950/80 hover:bg-red-600 border border-neutral-800/60 p-4 rounded-full text-white transition-all shadow-2xl flex items-center justify-center"
                      >
                        {simIsPlaying ? <Tv size={22} className="animate-pulse" /> : <Play size={22} className="ml-0.5" />}
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-3 bg-neutral-950/80 px-2.5 py-1 rounded text-[9px] font-mono text-zinc-300 border border-neutral-800 tracking-wider">
                      {simIsPlaying ? 'STREAMING H.264 1080p' : 'BUFFER PAUSED'}
                    </div>
                  </div>
                </div>
              )}

              {/* Theater Control Overlays */}
              <div className="absolute top-3 left-3 right-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-950/80 px-4 py-2 rounded-xl border border-neutral-900 backdrop-blur z-10">
                <div className="truncate">
                  <span className="text-xs font-bold block text-white truncate">{activeVideo.title}</span>
                  <span className="text-[10px] text-zinc-400 block truncate mt-0.5">{activeVideo.channel}</span>
                </div>
                {/* Integration toggle */}
                <button
                  id="toggle-iframe-mode-btn"
                  onClick={() => {
                    setUseIframe(!useIframe);
                    addLog(`Video System: Toggled streaming interface engine to ${!useIframe ? 'iFrame Embed' : 'Dashboard Mirror'}.`);
                  }}
                  className={`px-2.5 py-1 text-[9px] rounded-lg font-medium border transition-colors ${
                    useIframe 
                      ? 'bg-red-950 border-red-800 text-red-200' 
                      : 'bg-neutral-900 border-neutral-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {useIframe ? 'Switch to Cast Player' : 'Switch to Web Embed'}
                </button>
              </div>

              {/* Bottom Playback Overlay Slider */}
              {!useIframe && (
                <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-950/90 p-3 rounded-xl border border-neutral-900 backdrop-blur z-10 flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-mono text-zinc-400">01:42</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={simPlayProgress}
                      onChange={(e) => setSimPlayProgress(parseInt(e.target.value))}
                      className="flex-1 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                    />
                    <span className="text-[9px] font-mono text-zinc-400">{activeVideo.duration}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <div className="flex gap-4">
                      <button onClick={() => setSimIsPlaying(!simIsPlaying)} className="text-zinc-400 hover:text-white">
                        <Tv size={13} className={simIsPlaying ? "text-red-500" : ""} />
                      </button>
                      <button className="text-zinc-400 hover:text-white">
                        <Volume2 size={13} />
                      </button>
                    </div>
                    <span className="text-[9px] text-zinc-500 font-mono flex items-center gap-1">
                      <Sparkles size={10} className="text-yellow-400 animate-spin-slow" /> Levin High-Fidelity Cast Active
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Simulated comments segment to make theater mode super professional */}
            <div className="h-[75px] bg-neutral-950 border-t border-neutral-900 px-5 py-2.5 flex gap-4 select-none flex-shrink-0">
              <div className="rounded-full bg-red-900/20 p-2 text-red-400 h-9 w-9 flex items-center justify-center">
                <Youtube size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-zinc-500 font-mono uppercase block">Channel info & metrics</span>
                <span className="text-xs font-semibold block text-zinc-200 truncate mt-0.5">{activeVideo.channel}</span>
                <span className="text-[10px] text-zinc-400 block truncate mt-0.5">{activeVideo.views} • Uploaded via mobile device casting</span>
              </div>
            </div>

          </div>
        ) : (
          /* VIDEO GRID INDEX FEED */
          <div className="p-4 space-y-4 select-none">
            
            <div className="flex items-center justify-between pb-1 border-b border-neutral-900">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1">
                <Sliders size={11} className="text-red-500" /> Recommended for Levin screen
              </h3>
              <span className="text-[10px] text-zinc-500 font-mono">Baidu CarLife+ Mirror Stream</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {videosList.map((video) => (
                <button
                  id={`video-card-${video.id}`}
                  key={video.id}
                  onClick={() => selectVideo(video)}
                  className="bg-[#121314] hover:bg-zinc-900 border border-neutral-800 rounded-xl overflow-hidden text-left hover:border-zinc-700 transition-all p-0 focus:outline-none flex flex-col group cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="aspect-video w-full bg-neutral-950 relative overflow-hidden flex-shrink-0">
                    <img 
                      src={video.thumbnailUrl} 
                      alt={video.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                    />
                    {/* Time Badge */}
                    <div className="absolute bottom-2 right-2 bg-neutral-950/90 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded text-zinc-200 border border-neutral-900">
                      {video.duration}
                    </div>
                  </div>

                  {/* Desc */}
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-zinc-100 group-hover:text-red-400 line-clamp-2 leading-snug">
                        {video.title}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-medium block mt-1.5 truncate">
                        {video.channel}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] text-zinc-500 font-mono pt-2 border-t border-neutral-900/60 mt-2">
                      <span className="flex items-center gap-0.5">
                        <Eye size={10} /> {video.views}
                      </span>
                      <span className="flex items-center gap-0.5 text-zinc-400 font-bold">
                        <Play size={8} fill="currentColor" /> Play
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {videosList.length === 0 && (
              <div className="text-center py-12 text-zinc-500 bg-neutral-950 rounded-xl border border-neutral-900">
                <Youtube size={20} className="mx-auto text-zinc-700 mb-1" />
                <p className="text-xs font-mono">No matching videos. Clear search filters.</p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
