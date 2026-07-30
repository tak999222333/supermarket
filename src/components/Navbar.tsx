import React from 'react';
import { Camera, Receipt, BarChart3, Code2, Sparkles, Store, Smartphone } from 'lucide-react';

interface NavbarProps {
  activeTab: 'single' | 'batch' | 'tracker' | 'api';
  setActiveTab: (tab: 'single' | 'batch' | 'tracker' | 'api') => void;
  savedCount: number;
  onOpenInstallGuide?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, savedCount, onOpenInstallGuide }) => {
  return (
    <>
      {/* Top Header Bar for Desktop & Mobile Header */}
      <header className="bg-slate-900/95 border-b border-slate-800 text-white sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Brand Logo & Title */}
            <div
              className="flex items-center space-x-2.5 cursor-pointer"
              onClick={() => setActiveTab('single')}
            >
              <img
                src="/src/assets/images/grocery_price_wizard_icon_1785430302048.jpg"
                alt="格價精靈 App Logo"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-rose-500/40 shadow-md object-cover shrink-0"
              />
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-base sm:text-lg tracking-tight text-white flex items-center space-x-1">
                    <span>格價精靈</span>
                    <span className="text-amber-400 text-xs sm:text-sm font-bold">(超市比價)</span>
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] sm:text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    v1.0.0
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenInstallGuide?.();
                    }}
                    className="px-1.5 py-0.5 rounded text-[10px] sm:text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/40 transition-colors flex items-center space-x-1"
                    title="點擊查看 iPhone 加入主畫面教學"
                  >
                    <Smartphone className="w-3 h-3 text-rose-400" />
                    <span>加落主畫面</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  惠康 · 百佳 · Donki · AEON · HKTVmall · 全聯
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden sm:flex items-center space-x-1.5">
              <button
                onClick={() => setActiveTab('single')}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'single'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>標籤 AI 掃描</span>
              </button>

              <button
                onClick={() => setActiveTab('batch')}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'batch'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>小票整張辨識</span>
              </button>

              <button
                onClick={() => setActiveTab('tracker')}
                className={`relative flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'tracker'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>比價追蹤簿</span>
                {savedCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] font-black bg-amber-400 text-slate-900 rounded-full">
                    {savedCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('api')}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'api'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Code2 className="w-4 h-4" />
                <span>API 規範</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* iOS Mobile Bottom Navigation Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-2xl">
        <div className="grid grid-cols-4 gap-1">
          <button
            onClick={() => setActiveTab('single')}
            className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all min-h-[48px] ${
              activeTab === 'single'
                ? 'bg-rose-600/20 text-rose-400 font-bold border border-rose-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-5 h-5 mb-1" />
            <span className="text-[11px] leading-none">標籤掃描</span>
          </button>

          <button
            onClick={() => setActiveTab('batch')}
            className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all min-h-[48px] ${
              activeTab === 'batch'
                ? 'bg-rose-600/20 text-rose-400 font-bold border border-rose-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Receipt className="w-5 h-5 mb-1" />
            <span className="text-[11px] leading-none">整張小票</span>
          </button>

          <button
            onClick={() => setActiveTab('tracker')}
            className={`relative flex flex-col items-center justify-center py-2 rounded-xl transition-all min-h-[48px] ${
              activeTab === 'tracker'
                ? 'bg-rose-600/20 text-rose-400 font-bold border border-rose-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <BarChart3 className="w-5 h-5 mb-1" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-2.5 w-4 h-4 text-[9px] font-black bg-amber-400 text-slate-950 rounded-full flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </div>
            <span className="text-[11px] leading-none">比價簿</span>
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all min-h-[48px] ${
              activeTab === 'api'
                ? 'bg-indigo-600/20 text-indigo-400 font-bold border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-5 h-5 mb-1" />
            <span className="text-[11px] leading-none">API 規範</span>
          </button>
        </div>
      </div>
    </>
  );
};
