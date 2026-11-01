'use client';

import React, { useState } from 'react';
import { 
  Settings2, 
  Minus, 
  Plus, 
  Type, 
  Sun, 
  Moon, 
  BookOpen, 
  RotateCcw 
} from 'lucide-react';
import { ReaderSettings } from '@/types';

interface ReaderToolbarProps {
  settings: ReaderSettings;
  onUpdateSettings: (newSettings: Partial<ReaderSettings>) => void;
}

export default function ReaderToolbar({ settings, onUpdateSettings }: ReaderToolbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const resetDefaults = () => {
    onUpdateSettings({
      fontSize: 18,
      fontFamily: 'sans',
      lineHeight: 1.8,
      theme: 'dark',
    });
  };

  return (
    <div className="relative">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#182236] border border-slate-700 hover:border-sky-500 text-slate-200 shadow-lg transition-all"
        title="Tùy chỉnh giao diện đọc"
      >
        <Settings2 className="w-3.5 h-3.5 text-sky-400" />
        <span className="hidden sm:inline">Cài đặt đọc</span>
      </button>

      {/* Settings Modal / Popover */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-[#141b2c] border border-slate-700 rounded-2xl p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Settings2 className="w-4 h-4 text-sky-400" />
              Tùy Chỉnh Trải Nghiệm Đọc
            </span>
            <button
              onClick={resetDefaults}
              className="text-[11px] text-slate-400 hover:text-sky-400 flex items-center gap-1"
              title="Đặt lại mặc định"
            >
              <RotateCcw className="w-3 h-3" />
              Mặc định
            </button>
          </div>

          {/* Theme Palette */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
              Màu Nền Giao Diện
            </label>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  settings.theme === 'dark'
                    ? 'border-sky-400 ring-2 ring-sky-500/30'
                    : 'border-slate-700'
                } bg-[#0f141f] text-slate-200 flex flex-col items-center gap-1`}
              >
                <Moon className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-[10px]">Tối</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'oled' })}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  settings.theme === 'oled'
                    ? 'border-sky-400 ring-2 ring-sky-500/30'
                    : 'border-slate-700'
                } bg-black text-slate-300 flex flex-col items-center gap-1`}
              >
                <Moon className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px]">OLED</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'sepia' })}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  settings.theme === 'sepia'
                    ? 'border-amber-600 ring-2 ring-amber-500/30'
                    : 'border-amber-800/40'
                } bg-[#fbf0d9] text-[#4a3525] flex flex-col items-center gap-1`}
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                <span className="text-[10px]">Vàng Giấy</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  settings.theme === 'light'
                    ? 'border-sky-500 ring-2 ring-sky-500/30'
                    : 'border-slate-300'
                } bg-white text-slate-900 flex flex-col items-center gap-1`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[10px]">Sáng</span>
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1.5">
              <span>Cỡ Chữ</span>
              <span className="text-sky-400">{settings.fontSize}px</span>
            </div>
            <div className="flex items-center gap-3 bg-[#0d131f] p-1.5 rounded-xl border border-slate-800">
              <button
                onClick={() => onUpdateSettings({ fontSize: Math.max(14, settings.fontSize - 1) })}
                className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min="14"
                max="30"
                value={settings.fontSize}
                onChange={e => onUpdateSettings({ fontSize: Number(e.target.value) })}
                className="flex-1 accent-sky-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
              />
              <button
                onClick={() => onUpdateSettings({ fontSize: Math.min(30, settings.fontSize + 1) })}
                className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
              Kiểu Phông Chữ
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => onUpdateSettings({ fontFamily: 'sans' })}
                className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  settings.fontFamily === 'sans'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                } font-sans`}
              >
                Không Chân
              </button>
              <button
                onClick={() => onUpdateSettings({ fontFamily: 'serif' })}
                className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  settings.fontFamily === 'serif'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                } font-serif`}
              >
                Có Chân
              </button>
              <button
                onClick={() => onUpdateSettings({ fontFamily: 'mono' })}
                className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  settings.fontFamily === 'mono'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                } font-mono`}
              >
                Máy Tính
              </button>
            </div>
          </div>

          {/* Line Height */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
              Giãn Dòng
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1.5, 1.8, 2.2].map(lh => (
                <button
                  key={lh}
                  onClick={() => onUpdateSettings({ lineHeight: lh })}
                  className={`py-1 rounded-lg text-xs font-semibold border transition-all ${
                    settings.lineHeight === lh
                      ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                      : 'border-slate-700 bg-slate-800/60 text-slate-400'
                  }`}
                >
                  {lh === 1.5 ? 'Gọn' : lh === 1.8 ? 'Vừa vặn' : 'Thoáng'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
