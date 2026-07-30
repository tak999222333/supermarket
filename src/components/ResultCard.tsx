import React, { useState } from 'react';
import { ScanResult } from '../types';
import { Copy, Check, Save, Edit3, Sparkles, Building2, Tag, DollarSign, FileJson } from 'lucide-react';

interface ResultCardProps {
  result: ScanResult;
  onSave?: (result: ScanResult) => void;
  isSaved?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, onSave, isSaved = false }) => {
  const [copiedJson, setCopiedJson] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editStore, setEditStore] = useState(result.store);
  const [editItem, setEditItem] = useState(result.item);
  const [editPrice, setEditPrice] = useState(result.price.toString());

  const currentResult: ScanResult = {
    store: isEditing ? editStore : result.store,
    item: isEditing ? editItem : result.item,
    price: isEditing ? (parseFloat(editPrice) || 0) : result.price,
  };

  // Strict JSON format output matching system prompt schema
  const rawJsonString = JSON.stringify(currentResult, null, 2);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(rawJsonString);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl text-slate-100">
      {/* Header bar */}
      <div className="bg-slate-800/80 px-4 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm sm:text-base">AI 辨識提取結果</h3>
            <p className="text-[10px] sm:text-xs text-slate-400">繁體中文 · 淨化品名 · 單價計算</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700 min-h-[36px]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? '完成校對' : '手動校對'}</span>
          </button>

          {onSave && (
            <button
              onClick={() => onSave(currentResult)}
              disabled={isSaved}
              className={`flex items-center space-x-1 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all min-h-[36px] ${
                isSaved
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/30'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaved ? '已存入比價簿' : '存入比價簿'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Content Fields */}
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* Store */}
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center text-[11px] font-semibold text-slate-400 space-x-1">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>商店 (Store)</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={editStore}
                onChange={(e) => setEditStore(e.target.value)}
                placeholder="惠康 / 百佳 / Donki"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            ) : (
              <div className="text-base sm:text-lg font-bold text-amber-300">
                {currentResult.store || <span className="text-slate-500 italic text-xs">""</span>}
              </div>
            )}
          </div>

          {/* Item */}
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center text-[11px] font-semibold text-slate-400 space-x-1">
              <Tag className="w-3.5 h-3.5 text-indigo-400" />
              <span>品名與規格 (Item - 繁體)</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={editItem}
                onChange={(e) => setEditItem(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-400"
              />
            ) : (
              <div className="text-sm sm:text-base font-bold text-white line-clamp-2">
                {currentResult.item || <span className="text-slate-500 italic text-xs">未發現品名</span>}
              </div>
            )}
          </div>

          {/* Price */}
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center text-[11px] font-semibold text-slate-400 space-x-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>計算單價 (Price)</span>
            </div>
            {isEditing ? (
              <input
                type="number"
                step="0.1"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            ) : (
              <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
                ${currentResult.price.toFixed(1)}
              </div>
            )}
          </div>
        </div>

        {/* Pure JSON Code Display */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-300">
              <FileJson className="w-3.5 h-3.5 text-rose-400" />
              <span>符合 Schema 之純 JSON 輸出</span>
            </div>
            <button
              onClick={handleCopyJson}
              className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors border border-slate-700"
            >
              {copiedJson ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-bold text-[11px]">已複製 JSON</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-[11px]">複製純 JSON</span>
                </>
              )}
            </button>
          </div>

          <pre className="bg-slate-950 p-3.5 rounded-xl text-emerald-400 text-xs font-mono overflow-x-auto border border-slate-800 leading-relaxed">
            {rawJsonString}
          </pre>
        </div>
      </div>
    </div>
  );
};
