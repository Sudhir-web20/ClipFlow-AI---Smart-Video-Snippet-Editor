
import React, { useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Maximize, Settings } from 'lucide-react';
import { TemplateType } from '../../types';

interface VideoPreviewProps {
  url: string;
  currentTime: number;
  isPlaying: boolean;
  onTimeUpdate: (time: number) => void;
  onTogglePlay: () => void;
  aspectRatio: TemplateType;
  clipRange?: { start: number; end: number };
  isExporting?: boolean;
}

const VideoPreview: React.FC<VideoPreviewProps> = ({ 
  url, 
  currentTime, 
  isPlaying, 
  onTimeUpdate, 
  onTogglePlay, 
  aspectRatio, 
  clipRange,
  isExporting = false
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (videoRef.current && Math.abs(videoRef.current.currentTime - currentTime) > 0.5) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  // Handle Clipping and Looping
  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const time = e.currentTarget.currentTime;
    
    // IMPORTANT: Disable internal looping logic during export to allow the handleExport recorder
    // to detect the exact clip.end moment without the video jumping back early.
    if (clipRange && !isExporting) {
      if (time >= clipRange.end) {
        e.currentTarget.currentTime = clipRange.start;
        onTimeUpdate(clipRange.start);
        return;
      }
      if (time < clipRange.start) {
        e.currentTarget.currentTime = clipRange.start;
        onTimeUpdate(clipRange.start);
        return;
      }
    }
    
    onTimeUpdate(time);
  };

  const containerAspectClass = (aspectRatio === TemplateType.REELS || aspectRatio === TemplateType.SHORTS) 
    ? 'aspect-[9/16] w-[280px]' 
    : 'aspect-video w-full';

  return (
    <div className="flex flex-col items-center gap-6">
      <div className={`relative bg-black rounded-[32px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 ${containerAspectClass} transition-all duration-500 ring-1 ring-white/5`}>
        <video
          ref={videoRef}
          src={url}
          className="w-full h-full object-cover"
          onTimeUpdate={handleTimeUpdate}
          crossOrigin="anonymous"
        />
        
        {/* Recording Indicator */}
        {isExporting && (
          <div className="absolute top-4 right-4 z-[60]">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-red-600 rounded-full border border-red-400/50 shadow-lg animate-pulse">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span className="text-[10px] font-black text-white uppercase tracking-widest">RECORDING CLIP</span>
             </div>
          </div>
        )}

        {/* Overlay Badge for Active Snippet */}
        {clipRange && !isExporting && (
          <div className="absolute top-4 left-4 z-10">
            <div className="px-2 py-1 glass rounded-md flex items-center gap-1.5 border border-indigo-500/30">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-indigo-200 uppercase tracking-tighter">Snippet Active</span>
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={onTogglePlay} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                  {isPlaying ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" />}
                </button>
                <span className="text-xs font-mono text-white/90 bg-black/40 px-2 py-1 rounded">
                  {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Settings size={18} className="text-white/60 hover:text-white cursor-pointer" />
                <Maximize size={18} className="text-white/60 hover:text-white cursor-pointer" />
              </div>
           </div>
        </div>
      </div>
      
      <div className="flex items-center gap-10 glass px-8 py-4 rounded-full border border-white/10 shadow-xl">
        <button onClick={() => { if(videoRef.current) videoRef.current.currentTime -= 5; }} className="text-white/40 hover:text-white transition-colors"><SkipBack size={24} /></button>
        <button 
          onClick={onTogglePlay}
          className="w-14 h-14 flex items-center justify-center bg-indigo-600 rounded-full text-white shadow-2xl hover:bg-indigo-500 transition-all hover:scale-110 active:scale-95 group"
        >
          {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="translate-x-0.5" />}
        </button>
        <button onClick={() => { if(videoRef.current) videoRef.current.currentTime += 5; }} className="text-white/40 hover:text-white transition-colors"><SkipForward size={24} /></button>
      </div>
    </div>
  );
};

export default VideoPreview;
