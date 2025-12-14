
import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Loader, Stats } from '@react-three/drei';
import { Settings, Camera, Upload, X, Activity, Sun, Gauge, Film, Snowflake, Flame, Type, Zap } from 'lucide-react';
import TreeScene from './components/TreeScene';
import VisionController from './components/VisionController';
import { TreeSettings, ThemeMode } from './types';
import * as THREE from 'three';

const App: React.FC = () => {
  // State - Defaults tuned for "Trump-style" Luxury (Deep Emerald & Gold)
  const [settings, setSettings] = useState<TreeSettings>({
    theme: 'warm',
    treeColor: '#1a472a', // UPDATED: More visible Forest Green to allow gradients to work
    lightColor: '#FFD700', // Rich Gold
    bloomStrength: 1.5,   // Movie-grade glow
    bloomThreshold: 0.6,  // Only glow the really bright stuff
    rotationSpeed: 0.0,   // Manual control takes over
    gestureSensitivity: 1.5, // Default high sensitivity
    particleBrightness: 1.1, // Default sparkle intensity
    explodeSpeed: 1.0     // Default burst speed
  });

  const [photos, setPhotos] = useState<string[]>([]);
  const [customText, setCustomText] = useState("");
  
  const [showUI, setShowUI] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [galleryMode, setGalleryMode] = useState(false); 
  
  // Interactive Controls
  const [manualExplode, setManualExplode] = useState(0); // 0 to 1

  // Handle Photo Upload
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const newPhotos = Array.from(event.target.files).map(file => URL.createObjectURL(file as unknown as Blob));
      setPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  const toggleTheme = () => {
      setSettings(prev => {
          // Cycle: Warm -> Cool -> Synth -> Warm
          if (prev.theme === 'warm') {
              return {
                  ...prev,
                  theme: 'cool',
                  treeColor: '#0f172a', // Midnight Blue
                  lightColor: '#00ffff', // Cyan
              };
          } else if (prev.theme === 'cool') {
              return {
                  ...prev,
                  theme: 'synth',
                  treeColor: '#240046', // Deep Violet / Indigo
                  lightColor: '#ff00ff', // Electric Magenta
              };
          } else {
              return {
                  ...prev,
                  theme: 'warm',
                  treeColor: '#1a472a', // Forest Green
                  lightColor: '#FFD700', // Gold
              };
          }
      });
  };

  // Helper for dynamic UI colors
  const getThemeColorClass = () => {
      if (settings.theme === 'warm') return 'text-amber-500 border-amber-500/20 hover:bg-amber-500/10 accent-amber-500';
      if (settings.theme === 'cool') return 'text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/10 accent-cyan-400';
      return 'text-fuchsia-500 border-fuchsia-500/20 hover:bg-fuchsia-500/10 accent-fuchsia-500'; // Synth
  };
  
  const getThemeBorderClass = () => {
      if (settings.theme === 'warm') return 'border-amber-500/40';
      if (settings.theme === 'cool') return 'border-cyan-500/40';
      return 'border-fuchsia-500/40';
  };

  const getBackgroundGradient = () => {
      if (settings.theme === 'warm') return 'radial-gradient(circle at center, #1a1a1a 0%, #000000 100%)';
      if (settings.theme === 'cool') return 'radial-gradient(circle at center, #0f172a 0%, #000000 100%)';
      return 'radial-gradient(circle at center, #240046 0%, #0a0010 100%)'; // Deep Purple to Black
  };

  const getThemeIcon = () => {
      if (settings.theme === 'warm') return <Flame size={14} />;
      if (settings.theme === 'cool') return <Snowflake size={14} />;
      return <Zap size={14} />;
  };

  const getThemeName = () => {
      if (settings.theme === 'warm') return "切换至极地钻光";
      if (settings.theme === 'cool') return "切换至赛博霓虹";
      return "切换至皇家金绿";
  };

  return (
    <div className="relative w-full h-screen bg-[#000] text-white overflow-hidden font-serif">
      {/* Background Radial Gradient for Depth - Dynamic based on Theme */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none transition-colors duration-1000 ease-in-out"
        style={{ background: getBackgroundGradient() }}
      />

      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas
          dpr={[1, 2]} // Handle high DPI
          gl={{ 
            antialias: false, 
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
            alpha: true
          }}
          camera={{ position: [0, 0, 24], fov: 45 }}
        >
          {showDebug && <Stats />}
          
          <Suspense fallback={null}>
            <TreeScene 
              key={settings.theme} // Force remount on theme change to rebuild buffers cleanly
              settings={settings} 
              photos={photos} 
              manualExplodeFactor={manualExplode}
              isGalleryMode={galleryMode}
              customWords={customText.split(',').map(s => s.trim()).filter(s => s.length > 0)}
            />
          </Suspense>

          <EffectComposer enableNormalPass={false}>
            <Bloom 
              luminanceThreshold={settings.bloomThreshold} 
              mipmapBlur 
              intensity={settings.bloomStrength} 
              radius={0.6}
              levels={9}
            />
            <Vignette eskil={false} offset={0.2} darkness={0.7} />
          </EffectComposer>
        </Canvas>
      </div>

      <Loader 
        containerStyles={{ background: '#000000' }} 
        innerStyles={{ width: '40vw', height: '2px', background: '#333' }}
        barStyles={{ height: '100%', background: settings.theme === 'synth' ? '#FF00FF' : (settings.theme === 'cool' ? '#00FFFF' : '#FFD700') }}
        dataInterpolation={(p) => `正在加载虚拟现实 ${p.toFixed(0)}%`} 
      />

      {/* Vision Controller (New Feature) */}
      <VisionController active={showCamera && !galleryMode} />

      {/* Main UI */}
      <div className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-700 ${showUI ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Controls Panel (Bottom Left) */}
        <div className={`absolute bottom-8 left-8 w-80 bg-black/40 backdrop-blur-md border-l p-6 pointer-events-auto transition-all hover:bg-black/60 ${getThemeBorderClass()}`}>
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-white/10">
            <h2 className={`font-bold flex items-center gap-2 uppercase tracking-widest text-[11px] ${getThemeColorClass().split(' ')[0]}`}>
              <Settings size={12} /> 系统设置
            </h2>
            <div className="flex gap-2">
               {/* Theme Toggle */}
               <button 
                  onClick={toggleTheme}
                  className={`p-2 transition-all duration-500 rounded-sm border ${getThemeColorClass()}`}
                  title={getThemeName()}
                >
                  {getThemeIcon()}
               </button>

               {/* Gallery Mode Toggle */}
               <button 
                  onClick={() => {
                      const next = !galleryMode;
                      setGalleryMode(next);
                      if (next) setManualExplode(0.0); 
                      else setManualExplode(0.0);
                  }}
                  className={`p-2 transition-all duration-300 rounded-sm border ${galleryMode ? 'bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.2)]' : ''} ${getThemeColorClass()}`}
                  title="一键艺术轮播"
                >
                  <Film size={14} />
               </button>

               <button 
                  onClick={() => setShowCamera(!showCamera)}
                  disabled={galleryMode}
                  className={`p-2 transition-all duration-300 rounded-sm border ${showCamera && !galleryMode ? 'bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.2)]' : ''} ${galleryMode ? 'opacity-50 cursor-not-allowed' : ''} ${getThemeColorClass()}`}
                  title="切换手势控制"
                >
                  <Camera size={14} />
               </button>
               <button 
                  onClick={() => setShowDebug(!showDebug)}
                  className={`p-2 transition-all duration-300 rounded-sm border ${showDebug ? 'bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.2)]' : ''} ${getThemeColorClass()}`}
                  title="切换调试器"
                >
                  <Activity size={14} />
               </button>
            </div>
          </div>

          <div className="space-y-6">
            
            {/* Custom Text Input */}
            <div className={galleryMode ? 'opacity-30 pointer-events-none' : ''}>
               <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/50 mb-2">
                 <span className="flex items-center gap-2 font-bold"><Type size={12} className="text-white" /> 3D 祝福语 (逗号分隔)</span>
               </div>
               <input 
                  type="text" 
                  value={customText}
                  placeholder="JOY, LOVE, 2025"
                  onChange={(e) => setCustomText(e.target.value)}
                  className={`w-full bg-white/10 border-b-2 text-sm py-2 px-2 focus:outline-none focus:bg-white/20 transition-all font-bold tracking-widest rounded-t-sm ${getThemeColorClass().replace('hover:bg-amber-500/10', '').replace('hover:bg-cyan-500/10', '').replace('hover:bg-fuchsia-500/10', '')}`}
               />
            </div>

            {/* Explode Speed (New Feature) */}
            <div className={galleryMode ? 'opacity-30 pointer-events-none' : ''}>
               <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/50 mb-2">
                 <span className="flex items-center gap-2"><Zap size={10} /> 能量爆发速度</span>
                 <span>{(settings.explodeSpeed).toFixed(1)}x</span>
               </div>
               <input 
                  type="range" min="0.5" max="3.0" step="0.1"
                  value={settings.explodeSpeed}
                  onChange={(e) => setSettings({...settings, explodeSpeed: parseFloat(e.target.value)})}
                  className={`w-full h-[1px] bg-white/20 appearance-none cursor-pointer ${getThemeColorClass().split(' ').pop()}`}
               />
            </div>

            {/* Gesture Sensitivity */}
            <div className={galleryMode ? 'opacity-30 pointer-events-none' : ''}>
               <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/50 mb-2">
                 <span className="flex items-center gap-2"><Gauge size={10} /> 手势灵敏度</span>
                 <span>{(settings.gestureSensitivity).toFixed(1)}x</span>
               </div>
               <input 
                  type="range" min="0.5" max="3.0" step="0.1"
                  value={settings.gestureSensitivity}
                  onChange={(e) => setSettings({...settings, gestureSensitivity: parseFloat(e.target.value)})}
                  className={`w-full h-[1px] bg-white/20 appearance-none cursor-pointer ${getThemeColorClass().split(' ').pop()}`}
               />
            </div>

            {/* Particle Brightness */}
            <div>
               <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/50 mb-2">
                 <span className="flex items-center gap-2"><Sun size={10} /> 星尘光耀</span>
                 <span>{(settings.particleBrightness * 100).toFixed(0)}%</span>
               </div>
               <input 
                  type="range" min="0.0" max="2.0" step="0.1"
                  value={settings.particleBrightness}
                  onChange={(e) => setSettings({...settings, particleBrightness: parseFloat(e.target.value)})}
                  className={`w-full h-[1px] bg-white/20 appearance-none cursor-pointer ${getThemeColorClass().split(' ').pop()}`}
               />
            </div>

            {/* Bloom Intensity */}
            <div>
               <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/50 mb-2">
                 <span>梦幻光晕</span>
                 <span>{(settings.bloomStrength * 10).toFixed(0)}</span>
               </div>
               <input 
                  type="range" min="0" max="3" step="0.1"
                  value={settings.bloomStrength}
                  onChange={(e) => setSettings({...settings, bloomStrength: parseFloat(e.target.value)})}
                  className={`w-full h-[1px] bg-white/20 appearance-none cursor-pointer ${getThemeColorClass().split(' ').pop()}`}
               />
            </div>

             {/* Manual Explode Slider */}
             <div className={galleryMode ? 'opacity-30 pointer-events-none' : ''}>
               <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/50 mb-2">
                 <span>全景展开 (鼠标)</span>
                 <span>{(manualExplode * 100).toFixed(0)}%</span>
               </div>
               <input 
                  type="range" min="0" max="1" step="0.01"
                  value={manualExplode}
                  onChange={(e) => setManualExplode(parseFloat(e.target.value))}
                  className={`w-full h-[1px] bg-white/20 appearance-none cursor-pointer ${getThemeColorClass().split(' ').pop()}`}
               />
            </div>

            {/* Photo Upload */}
            <label className={`group flex items-center justify-center w-full py-3 mt-4 border transition-all duration-300 gap-2 text-[10px] uppercase tracking-[0.2em] font-bold cursor-pointer ${getThemeColorClass().replace('accent-', '')} ${settings.theme === 'warm' ? 'hover:bg-amber-500 hover:text-black' : (settings.theme === 'cool' ? 'hover:bg-cyan-500 hover:text-black' : 'hover:bg-fuchsia-500 hover:text-black')}`}>
              <Upload size={12} className="group-hover:scale-110 transition-transform" />
              上传记忆照片
              <input type="file" multiple accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      {/* Floating UI Toggles */}
      <div className="absolute top-8 right-8 z-20 flex flex-col gap-4 pointer-events-auto">
         <button 
           onClick={() => setShowUI(!showUI)}
           className={`w-10 h-10 border bg-black/20 backdrop-blur flex items-center justify-center transition-all duration-500 rounded-full ${getThemeColorClass().replace('accent-', '')} ${settings.theme === 'warm' ? 'hover:bg-amber-500/10 hover:text-white hover:shadow-[0_0_20px_rgba(255,180,0,0.6)]' : (settings.theme === 'cool' ? 'hover:bg-cyan-500/10 hover:text-white hover:shadow-[0_0_20px_rgba(0,255,255,0.6)]' : 'hover:bg-fuchsia-500/10 hover:text-white hover:shadow-[0_0_20px_rgba(255,0,255,0.6)]')}`}
         >
            {showUI ? <X size={16} /> : <Settings size={16} />}
         </button>
      </div>
    </div>
  );
};

export default App;
