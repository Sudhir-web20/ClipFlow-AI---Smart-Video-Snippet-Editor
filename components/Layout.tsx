
import React from 'react';
import { Video, Sparkles, Layers, Download, User, Menu } from 'lucide-react';

export type ViewType = 'studio' | 'assets' | 'templates';

interface LayoutProps {
  children: React.ReactNode;
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  const navItems = [
    { id: 'studio', label: 'Studio' },
    { id: 'assets', label: 'Assets' },
    { id: 'templates', label: 'Templates' },
    { id: 'community', label: 'Community' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="h-16 border-b border-white/5 glass sticky top-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onViewChange('studio')}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/20">
            <Video className="text-white" size={20} />
          </div>
          <span className="font-outfit text-xl font-bold tracking-tight text-white">ClipFlow <span className="text-indigo-500">AI</span></span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => item.id !== 'community' && onViewChange(item.id as ViewType)}
              className={`transition-all duration-300 relative py-2 ${
                activeView === item.id 
                  ? 'text-white' 
                  : 'text-white/40 hover:text-indigo-400'
              } ${item.id === 'community' ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {item.label}
              {activeView === item.id && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)] rounded-full" />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="hidden sm:flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg hover:scale-105 active:scale-95">
             <Sparkles size={16} /> Get Pro
          </button>
          <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
             <User size={18} className="text-white/60" />
          </div>
          <Menu className="sm:hidden text-white/60" size={24} />
        </div>
      </nav>

      <main className="flex-1 bg-gradient-to-b from-[#0a0a0a] to-black">
        {children}
      </main>

      {/* Footer / Mobile Nav */}
      <footer className="h-14 border-t border-white/5 glass flex items-center justify-center px-6">
        <p className="text-[10px] uppercase tracking-widest text-white/20 font-bold">Powered by Gemini 3.0 Pro & Remotion Engine</p>
      </footer>
    </div>
  );
};

export default Layout;
