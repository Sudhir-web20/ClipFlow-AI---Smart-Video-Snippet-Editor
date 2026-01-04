
import React, { useState, useRef, useEffect } from 'react';
import { VideoClip } from '../../types';
import { Scissors, Sparkles, Plus } from 'lucide-react';

interface TimelineProps {
  duration: number;
  currentTime: number;
  clips: VideoClip[];
  onSeek: (time: number) => void;
  onClipSelect: (id: string) => void;
  selectedClipId: string | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
}

const Timeline: React.FC<TimelineProps> = ({ duration, currentTime, clips, onSeek, onClipSelect, selectedClipId, isAnalyzing, onAnalyze }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    onSeek(percentage * duration);
  };

  const playheadPosition = (currentTime / duration) * 100;

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/40">Clip Timeline</h3>
          <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/60">{Math.floor(duration)}s TOTAL</span>
        </div>
        <button 
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
            isAnalyzing 
            ? 'bg-white/5 text-white/20 cursor-not-allowed' 
            : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white'
          }`}
        >
          {isAnalyzing ? (
            <>
              <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
              Analyzing with Gemini...
            </>
          ) : (
            <>
              <Sparkles size={14} />
              AI Smart Detect
            </>
          )}
        </button>
      </div>

      <div className="relative h-24 bg-white/5 rounded-xl border border-white/10 overflow-hidden cursor-crosshair group"
           ref={containerRef}
           onClick={handleTimelineClick}>
        
        {/* Mock Waveform */}
        <div className="absolute inset-0 flex items-center justify-center gap-[2px] opacity-20 pointer-events-none px-4">
          {Array.from({ length: 150 }).map((_, i) => (
            <div 
              key={i} 
              className="bg-indigo-400 w-[2px] rounded-full" 
              style={{ height: `${20 + Math.random() * 60}%` }}
            />
          ))}
        </div>

        {/* Clip Intervals */}
        {clips.map((clip) => {
          const left = (clip.start / duration) * 100;
          const width = ((clip.end - clip.start) / duration) * 100;
          const isSelected = selectedClipId === clip.id;

          return (
            <div
              key={clip.id}
              onClick={(e) => { e.stopPropagation(); onClipSelect(clip.id); }}
              className={`absolute top-0 bottom-0 cursor-pointer transition-all ${
                isSelected ? 'z-10 bg-indigo-500/30 border-x-2 border-indigo-400' : 'bg-white/10 hover:bg-white/20 border-x border-white/20'
              }`}
              style={{ left: `${left}%`, width: `${width}%` }}
            >
              <div className="px-2 py-1 text-[9px] font-bold uppercase truncate text-indigo-200">
                {clip.label}
              </div>
              {isSelected && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-1">
                  <Scissors size={10} className="text-white" />
                </div>
              )}
            </div>
          );
        })}

        {/* Playhead */}
        <div 
          className="absolute top-0 bottom-0 w-[2px] bg-white z-20 transition-all pointer-events-none"
          style={{ left: `${playheadPosition}%` }}
        >
          <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_white]" />
        </div>
      </div>

      {/* Manual Controls */}
      <div className="flex gap-2">
        <button className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/5 border border-white/10 text-xs text-white/60 hover:text-white hover:bg-white/10 transition-colors">
          <Plus size={14} /> Add Manual Clip
        </button>
      </div>
    </div>
  );
};

export default Timeline;
