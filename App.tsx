
import React, { useState, useEffect, useRef } from 'react';
import Layout, { ViewType } from './components/Layout';
import { VideoMetadata, VideoClip, TemplateType } from './types';
import { detectHighlights } from './services/geminiService';
import VideoPreview from './components/Editor/VideoPreview';
import Timeline from './components/Editor/Timeline';
import { 
  Upload, FileVideo, CheckCircle, Wand2, Type as TypeIcon, 
  Layout as LayoutIcon, Zap, Download, Play, 
  Filter, Search, MoreHorizontal
} from 'lucide-react';
import gsap from 'gsap';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('studio');
  const [video, setVideo] = useState<VideoMetadata | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [template, setTemplate] = useState<TemplateType>(TemplateType.REELS);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const mainContentRef = useRef<HTMLDivElement>(null);
  const activeClip = clips.find(c => c.id === selectedClipId);

  // Animation: Triggered when the video is loaded
  useEffect(() => {
    if (video && activeView === 'studio') {
      const ctx = gsap.context(() => {
        gsap.from('.editor-screen', { 
          opacity: 0, 
          y: 30, 
          duration: 0.8, 
          ease: 'power3.out',
          clearProps: 'all'
        });
      }, mainContentRef);
      return () => ctx.revert();
    }
  }, [video, activeView]);

  // Animation: Triggered when clips are analyzed
  useEffect(() => {
    if (clips.length > 0 && activeView === 'studio') {
      const ctx = gsap.context(() => {
        gsap.from('.clip-card', { 
          opacity: 0, 
          x: 20, 
          stagger: 0.1, 
          duration: 0.5, 
          ease: 'back.out(1.7)' 
        });
      }, mainContentRef);
      return () => ctx.revert();
    }
  }, [clips, activeView]);

  // Handle Video Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const url = URL.createObjectURL(file);
      setTimeout(() => {
        setVideo({
          name: file.name,
          size: file.size,
          duration: 320,
          url: url
        });
        setIsUploading(false);
      }, 1200);
    }
  };

  const runAnalysis = async () => {
    if (!video) return;
    setIsAnalyzing(true);
    const results = await detectHighlights(video.name, video.duration);
    setClips(results);
    setIsAnalyzing(false);
    if (results.length > 0) {
      setSelectedClipId(results[0].id);
      setCurrentTime(results[0].start);
    }
  };

  /**
   * Refined Export Logic:
   * 1. Disable player auto-looping.
   * 2. Seek precisely to clip start.
   * 3. Capture stream and stop recording strictly at clip end.
   */
  const handleExport = async () => {
    const videoEl = document.querySelector('video');
    if (!videoEl || !video) return;

    // Determine target range
    const clip = activeClip || { start: 0, end: video.duration, label: 'Full_Video' };
    const duration = clip.end - clip.start;
    
    setIsExporting(true);
    setExportProgress(0);
    setIsPlaying(false);

    // Mute during recording to avoid feedback
    const originalMuted = videoEl.muted;
    videoEl.muted = true;

    // Get capture stream (using modern and legacy fallbacks)
    // @ts-ignore
    const stream = videoEl.captureStream ? videoEl.captureStream() : (videoEl as any).mozCaptureStream();
    
    // Choose high-quality mime type
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') 
      ? 'video/webm;codecs=vp9' 
      : 'video/webm';

    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8000000 });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clip_${clip.label.replace(/\s+/g, '_').toLowerCase()}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Reset video state
      videoEl.muted = originalMuted;
      setIsExporting(false);
      setExportProgress(0);
      
      setTimeout(() => {
        alert("Export complete! Your snippet has been saved.");
      }, 200);
    };

    // Helper to start the actual recording process
    const startRecordingSession = () => {
      recorder.start();
      videoEl.play();
      
      const startTime = Date.now();
      const checkInterval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const progress = Math.min((elapsed / duration) * 100, 99);
        setExportProgress(progress);

        // Strict boundary check: Stop the moment we hit the clip end
        if (videoEl.currentTime >= clip.end || elapsed >= duration) {
          clearInterval(checkInterval);
          videoEl.pause();
          if (recorder.state === 'recording') {
            recorder.stop();
            setExportProgress(100);
          }
        }
      }, 30); // High frequency check for frame-perfect trim
    };

    // Seek to exactly the start of the snippet
    if (Math.abs(videoEl.currentTime - clip.start) < 0.1) {
      startRecordingSession();
    } else {
      const onSeeked = () => {
        videoEl.removeEventListener('seeked', onSeeked);
        startRecordingSession();
      };
      videoEl.addEventListener('seeked', onSeeked);
      videoEl.currentTime = clip.start;
    }
  };

  const renderStudio = () => {
    if (!video) {
      return (
        <div className="view-container max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold mb-8 animate-pulse">
            <Zap size={14} /> NEW: GEMINI PRO 3 ANALYSIS ENGINE
          </div>
          <h1 className="font-outfit text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-white to-indigo-500 bg-clip-text text-transparent">
            Turn long videos into <br /> viral clips in seconds.
          </h1>
          <p className="text-white/40 text-lg md:text-xl mb-12 max-w-2xl mx-auto">
            Upload your podcast, webinar, or YouTube video. Our AI finds the best hooks, adds captions, and formats for TikTok, Reels, & Shorts.
          </p>

          <div className="relative group max-w-lg mx-auto">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <label className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-white/10 rounded-3xl bg-black hover:bg-white/[0.02] cursor-pointer transition-all">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {isUploading ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-white/60 font-medium font-outfit">Reading Video Stream...</p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-indigo-600/10 rounded-full mb-4 group-hover:scale-110 transition-transform">
                      <Upload className="text-indigo-500" size={32} />
                    </div>
                    <p className="mb-2 text-sm text-white font-semibold">Drop MP4 or click to upload</p>
                    <p className="text-xs text-white/40 uppercase tracking-widest">Support up to 1GB • 4K Video</p>
                  </>
                )}
              </div>
              <input type="file" className="hidden" accept="video/*" onChange={handleFileChange} />
            </label>
          </div>
        </div>
      );
    }

    return (
      <div className="editor-screen h-full flex flex-col lg:flex-row view-container">
        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
               <div className="p-2 bg-indigo-600/20 rounded-lg"><FileVideo className="text-indigo-400" /></div>
               <div>
                  <h2 className="text-sm font-bold truncate max-w-[200px]">{video.name}</h2>
                  <p className="text-[10px] text-white/40 uppercase font-bold tracking-tighter">
                    {selectedClipId ? `Snippet Selected: ${activeClip?.label}` : 'Full Video Mode'}
                  </p>
               </div>
            </div>
            <div className="flex items-center gap-2">
               <button 
                 onClick={handleExport}
                 disabled={isExporting}
                 className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg active:scale-95 disabled:opacity-50 ${
                   selectedClipId ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-white text-black hover:bg-white/90'
                 }`}
               >
                 {isExporting ? `Rendering...` : <><Download size={16} /> Export {selectedClipId ? 'Snippet' : 'Full Video'}</>}
               </button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8">
            <div className="flex flex-col gap-8">
              <VideoPreview 
                url={video.url} 
                currentTime={currentTime} 
                isPlaying={isPlaying} 
                onTimeUpdate={setCurrentTime}
                onTogglePlay={() => setIsPlaying(!isPlaying)}
                aspectRatio={template}
                clipRange={activeClip ? { start: activeClip.start, end: activeClip.end } : undefined}
                isExporting={isExporting}
              />
              
              <Timeline 
                duration={video.duration}
                currentTime={currentTime}
                clips={clips}
                onSeek={setCurrentTime}
                onClipSelect={(id) => {
                  const c = clips.find(x => x.id === id);
                  if (c) {
                    setSelectedClipId(id === selectedClipId ? null : id);
                    if (id !== selectedClipId) setCurrentTime(c.start);
                  }
                }}
                selectedClipId={selectedClipId}
                isAnalyzing={isAnalyzing}
                onAnalyze={runAnalysis}
              />
            </div>

            <div className="flex flex-col gap-6">
               <div className="glass rounded-2xl p-4 flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                    <LayoutIcon size={12} /> Format Template
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[TemplateType.REELS, TemplateType.SHORTS, TemplateType.SQUARE, TemplateType.HORIZONTAL].map((t) => (
                      <button 
                        key={t}
                        onClick={() => setTemplate(t)}
                        className={`p-3 rounded-xl border text-[10px] font-bold transition-all uppercase tracking-tighter ${
                          template === t ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'
                        }`}
                      >
                        {t === TemplateType.REELS ? 'Instagram' : 
                         t === TemplateType.SHORTS ? 'Shorts' :
                         t === TemplateType.SQUARE ? 'Post (1:1)' : 'Landscape'}
                      </button>
                    ))}
                  </div>
               </div>

               <div className="flex-1 flex flex-col gap-3">
                  <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest px-2 flex justify-between">
                    <span>AI Snippets</span>
                    {selectedClipId && <button onClick={() => setSelectedClipId(null)} className="text-indigo-400 hover:text-white transition-colors">Clear Selection</button>}
                  </h3>
                  <div className="flex flex-col gap-2 overflow-y-auto max-h-[400px] pr-1 custom-scrollbar">
                    {clips.length === 0 ? (
                      <div className="p-8 text-center glass rounded-2xl border-dashed border-white/10">
                         <Wand2 className="mx-auto text-white/20 mb-3" size={32} />
                         <p className="text-xs text-white/40 leading-relaxed">No snippets yet. <br/> Run Gemini analysis.</p>
                      </div>
                    ) : (
                      clips.map(clip => (
                        <div 
                          key={clip.id}
                          onClick={() => {
                            setSelectedClipId(clip.id);
                            setCurrentTime(clip.start);
                          }}
                          className={`clip-card p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between group ${
                            selectedClipId === clip.id ? 'bg-indigo-600/20 border-indigo-500/50 ring-1 ring-indigo-500/50' : 'glass border-white/5 hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-white/5 rounded flex items-center justify-center group-hover:bg-indigo-600/20 transition-colors">
                               {clip.type === 'hook' ? '🪝' : clip.type === 'cta' ? '🚀' : '✨'}
                             </div>
                             <div>
                                <p className="text-xs font-bold truncate max-w-[150px]">{clip.label}</p>
                                <p className="text-[10px] text-white/40">{Math.floor(clip.end - clip.start)}s • Viral Score: 9.{Math.floor(Math.random()*9)}</p>
                             </div>
                          </div>
                          {selectedClipId === clip.id && <CheckCircle size={14} className="text-indigo-400" />}
                        </div>
                      ))
                    )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAssets = () => (
    <div className="view-container p-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-outfit font-bold mb-1">Your Media Assets</h1>
          <p className="text-white/40 text-sm">Manage your rendered clips and source files.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-500 transition-colors whitespace-nowrap">
            <Upload size={16} /> Upload New
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[
          { id: 1, name: 'Podcast Intro Clip', date: 'Oct 12, 2024', type: '9:16', duration: '15s', status: 'ready' },
          { id: 2, name: 'Main Interview Hook', date: 'Oct 11, 2024', type: '9:16', duration: '45s', status: 'ready' },
        ].map((asset) => (
          <div key={asset.id} className="glass rounded-2xl overflow-hidden group hover:border-indigo-500/30 transition-all border border-white/5">
            <div className="aspect-video bg-white/5 relative flex items-center justify-center">
                <Play className="text-white/20 group-hover:text-white transition-colors group-hover:scale-110" size={32} fill="currentColor" />
            </div>
            <div className="p-4">
              <h3 className="text-sm font-bold truncate group-hover:text-indigo-400 transition-colors">{asset.name}</h3>
              <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{asset.date} • {asset.duration}</p>
            </div>
            <div className="p-4 pt-0 flex gap-2">
              <button 
                onClick={() => setActiveView('studio')}
                className="flex-1 py-1.5 bg-white/5 hover:bg-indigo-600 text-white text-[10px] font-bold rounded-lg transition-all border border-white/10 uppercase tracking-widest active:scale-95"
              >
                Open
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Layout activeView={activeView} onViewChange={setActiveView}>
      <div ref={mainContentRef} className="h-full">
        {activeView === 'studio' && renderStudio()}
        {activeView === 'assets' && renderAssets()}
        {activeView === 'templates' && (
          <div className="view-container p-8 text-center text-white/40">Template Library Content...</div>
        )}
      </div>

      {isExporting && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="max-w-md w-full glass p-10 rounded-[40px] text-center flex flex-col gap-8 shadow-2xl border border-white/10 ring-1 ring-white/10">
             <div className="relative w-28 h-28 mx-auto">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
                  <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="6" fill="transparent" 
                    className="text-indigo-500 transition-all duration-100 ease-linear"
                    strokeDasharray={301.6}
                    strokeDashoffset={301.6 - (301.6 * exportProgress) / 100}
                    style={{ strokeLinecap: 'round' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-outfit font-bold text-3xl text-white">{Math.floor(exportProgress)}%</span>
                  <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-indigo-400">Rendering</span>
                </div>
             </div>
             <div>
               <h3 className="font-outfit text-2xl font-bold tracking-tight text-white mb-2">Trimming Snippet</h3>
               <p className="text-white/50 text-xs leading-relaxed max-w-xs mx-auto">
                 Capturing high-fidelity frames for <span className="text-white font-bold">{activeClip?.label || 'selected area'}</span>. 
                 Please keep this window active while rendering.
               </p>
             </div>
             <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all duration-100 ease-linear" style={{ width: `${exportProgress}%` }}></div>
             </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
