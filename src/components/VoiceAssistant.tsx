/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  X, 
  Send, 
  Sparkles, 
  Volume2, 
  MapPin, 
  Music, 
  Phone, 
  MessageSquare,
  Compass
} from 'lucide-react';

interface VoiceAssistantProps {
  onClose: () => void;
  onExecuteAction: (action: string, parameter: string) => void;
  addLog: (msg: string) => void;
  activeAppMode: string;
}

export default function VoiceAssistant({
  onClose,
  onExecuteAction,
  addLog,
  activeAppMode
}: VoiceAssistantProps) {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultText, setResultText] = useState<'idle' | 'listening' | 'speaking' | 'parsed'>('idle');
  const [verbalResponse, setVerbalResponse] = useState('');

  // Preset quick commands
  const VOICE_SHORTCUTS = [
    { text: 'Navigate to Central Park 🌲', icon: MapPin },
    { text: 'Play Starboy 🎵', icon: Music },
    { text: 'Call Wife ❤️ 📞', icon: Phone },
    { text: 'Go to Settings ⚙️', icon: Compass }
  ];

  const triggerTts = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.05;
      utterance.onstart = () => setResultText('speaking');
      utterance.onend = () => setResultText('parsed');
      window.speechSynthesis.speak(utterance);
    } else {
      setResultText('parsed');
    }
  };

  const submitCommand = async (command: string) => {
    if (!command.trim() || isProcessing) return;
    setIsProcessing(true);
    setResultText('listening');
    setVerbalResponse('');
    
    addLog(`AI Voice: Driver spoke: "${command}"`);

    try {
      const res = await fetch('/api/voice-command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          command,
          activeApp: activeAppMode
        })
      });

      if (!res.ok) {
        throw new Error('API server returned error');
      }

      const data = await res.json();
      console.log("[Levin Voice Assistant Response]", data);

      if (data.verbalResponse) {
        setVerbalResponse(data.verbalResponse);
        triggerTts(data.verbalResponse);
        addLog(`AI Voice: Confirmation: "${data.verbalResponse}"`);
      }

      // Execute on-screen action
      if (data.action && data.action !== 'unrecognized') {
        setTimeout(() => {
          onExecuteAction(data.action, data.parameter);
        }, 1200);
      }

    } catch (error) {
      console.error(error);
      const errMsg = "Apologies, the Baidu link is buffering. Please verify network tethering.";
      setVerbalResponse(errMsg);
      triggerTts(errMsg);
      addLog(`AI Voice Error: Failed to contact processor.`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="voice-assistant-panel" className="absolute inset-0 bg-neutral-950/95 flex flex-col items-center justify-between p-6 z-50 select-none animate-fade-in font-sans text-white">
      
      {/* 1. Header close */}
      <div className="w-full flex justify-between items-center pb-2 border-b border-neutral-900 flex-shrink-0">
        <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1">
          <Sparkles size={12} className="text-cyan-400 animate-pulse" /> Levin Assistant (CarLife+ Client)
        </span>
        <button 
          id="close-voice-assist-btn"
          onClick={() => {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            onClose();
          }} 
          className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 p-1 rounded-full text-zinc-400 hover:text-white"
        >
          <X size={13} />
        </button>
      </div>

      {/* 2. GLOWING VOICE ASSISTANT ACOUSTIC ORB IN CENTER */}
      <div className="flex-1 flex flex-col justify-center items-center my-4 space-y-6">
        
        {/* Glowing Orb */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          {/* Cyan/indigo gradient aura ripples */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 animate-ping opacity-25 blur-sm" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-bl from-teal-400 via-blue-800 to-cyan-500 opacity-65 blur-md" />
          
          {/* Inner core mic button */}
          <div className="w-16 h-16 bg-neutral-900 border border-neutral-800 rounded-full z-10 flex items-center justify-center shadow-2xl relative">
            <Mic size={24} className={isProcessing || resultText === 'listening' ? "text-teal-400 animate-pulse" : "text-zinc-300"} />
            
            {/* Pulsing bars showing activity */}
            {(isProcessing || resultText === 'listening') && (
              <div className="absolute inset-0 rounded-full border-2 border-cyan-400 animate-ping" />
            )}
          </div>
        </div>

        {/* Text indicators */}
        <div className="text-center max-w-sm">
          {resultText === 'idle' && (
            <h2 className="text-sm font-bold text-zinc-200">Say or type a Levin car command</h2>
          )}
          {resultText === 'listening' && (
            <h2 className="text-sm font-bold text-cyan-400 animate-pulse">Levin Assistant is thinking...</h2>
          )}
          {resultText === 'speaking' && (
            <h2 className="text-sm font-bold text-teal-400 flex items-center justify-center gap-1.5 leading-none">
              <Volume2 size={15} className="animate-bounce" /> Speaking aloud
            </h2>
          )}
          {resultText === 'parsed' && (
            <h2 className="text-sm font-bold text-emerald-400 flex items-center justify-center gap-1.5 leading-none">
              <Sparkles size={13} /> Completed command execution
            </h2>
          )}

          {/* Result bubble speech text */}
          {verbalResponse && (
            <p className="text-xs text-neutral-200 font-semibold italic bg-neutral-900/60 p-3 rounded-xl border border-neutral-900 mt-4 leading-relaxed animate-fade-in shadow-xl">
              "{verbalResponse}"
            </p>
          )}
        </div>

      </div>

      {/* 3. Bottom Quick Shortcut Cards & Manual text fields */}
      <div className="w-full space-y-4 flex-shrink-0">
        
        {/* Shortcuts grid */}
        {resultText === 'idle' && (
          <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
            {VOICE_SHORTCUTS.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  id={`voice-preset-${item.text.split(' ')[1]}`}
                  key={item.text}
                  onClick={() => {
                    setInputText(item.text);
                    submitCommand(item.text);
                  }}
                  className="bg-neutral-900 hover:bg-neutral-850/80 border border-neutral-800 hover:border-cyan-800 p-2.5 rounded-xl text-left transition-all text-xs flex items-center gap-2 group cursor-pointer"
                >
                  <IconComp size={13} className="text-cyan-400 group-hover:text-white" />
                  <span className="truncate flex-1 text-zinc-300 group-hover:text-white font-medium">{item.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Text query input */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            submitCommand(inputText);
          }}
          className="flex gap-2 max-w-lg mx-auto bg-neutral-900 p-1.5 border border-neutral-800 rounded-full focus-within:border-cyan-800 shadow-2xl"
        >
          <input
            type="text"
            placeholder="Type driving request (e.g. Navigate to home, Play coffee shop lofi)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isProcessing}
            className="flex-1 bg-transparent border-0 text-xs px-3 focus:outline-none focus:ring-0 leading-none placeholder-zinc-650"
          />
          <button
            id="voice-command-send-btn"
            type="submit"
            disabled={!inputText.trim() || isProcessing}
            className="p-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:opacity-95 text-white rounded-full transition-all disabled:opacity-40"
          >
            <Send size={11} />
          </button>
        </form>

      </div>

    </div>
  );
}
