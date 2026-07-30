import React, { useState, useRef } from 'react';
import { SAMPLE_TAGS } from '../data/samples';
import { BatchScanResult } from '../types';
import { compressImageForOcr } from '../utils/imageCompressor';
import { Receipt, Sparkles, Upload, Loader2, Check, Save, Camera, Smartphone } from 'lucide-react';

interface BatchScannerViewProps {
  onSaveBatchToTracker: (store: string, items: Array<{ item: string; price: number }>) => void;
}

export const BatchScannerView: React.FC<BatchScannerViewProps> = ({ onSaveBatchToTracker }) => {
  const receiptSample = SAMPLE_TAGS.find((s) => s.type === 'receipt') || SAMPLE_TAGS[4];
  const [customImage, setCustomImage] = useState<string>(receiptSample.dataUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchScanResult | null>({
    store: 'AEON STYLE 康怡店',
    items: [
      { item: '明治鮮奶 930ml', price: 22.9 },
      { item: '日本白雞蛋 10隻裝', price: 20.0 },
      { item: '出前一丁麻油味 5包裝', price: 18.5 },
    ],
    totalPrice: 61.4,
  });
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const directCameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        setCustomImage(url);
        setBatchResult(null);
        setIsSaved(false);
        runBatchScan(url);
      };
      reader.readAsDataURL(file);
    }
  };

  const runBatchScan = async (imageUrl?: string) => {
    const rawUrl = imageUrl || customImage;
    if (!rawUrl) return;

    setIsLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      const targetUrl = await compressImageForOcr(rawUrl, 1800);
      const response = await fetch('/api/ocr-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: targetUrl }),
      });

      if (!response.ok) {
        throw new Error('小票批次辨識失敗');
      }

      const data: BatchScanResult = await response.json();
      setBatchResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '辨識收據小票時發生錯誤');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAll = () => {
    if (!batchResult) return;
    onSaveBatchToTracker(batchResult.store, batchResult.items);
    setIsSaved(true);
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      <input
        type="file"
        ref={directCameraInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        capture="environment"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Intro Header */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-emerald-500/20 p-4 sm:p-6 rounded-2xl shadow-xl space-y-2">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold">
          <Receipt className="w-3.5 h-3.5" />
          <span>整張購物小票批次 OCR 辨識</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          拍攝整張長條收據，自動列出所有項目
        </h2>
        <p className="text-xs sm:text-sm text-slate-300">
          支援一拍即辨識小票上的全部商品與價格，自動轉成<strong className="text-amber-300 font-semibold">繁體中文</strong>品名。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Mobile Camera & Preview Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
            <h3 className="font-bold text-white text-xs sm:text-sm">小票照片預覽</h3>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-black p-2 flex justify-center">
              <img src={customImage} alt="Receipt preview" className="max-h-72 object-contain rounded-lg" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => directCameraInputRef.current?.click()}
                className="py-3 px-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 min-h-[44px] shadow-md shadow-emerald-600/30 active:scale-95 transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>iPhone 拍整張小票</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="py-3 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center space-x-1.5 min-h-[44px]"
              >
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>選擇小票相片</span>
              </button>
            </div>

            <button
              onClick={() => runBatchScan()}
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-indigo-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/25 flex items-center justify-center space-x-2 disabled:opacity-50 min-h-[48px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI 掃描小票中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>開始批次 AI 辨識</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Multi-Item Table (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {isLoading && (
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mx-auto" />
              <p className="text-white font-bold text-sm">正在分析小票內容與細項...</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-2xl text-xs">
              {error}
            </div>
          )}

          {batchResult && !isLoading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              {/* Header */}
              <div className="bg-slate-800/80 p-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">識別商店</span>
                  <div className="text-base font-bold text-amber-300">{batchResult.store || '未指定超市'}</div>
                </div>

                <button
                  onClick={handleSaveAll}
                  disabled={isSaved}
                  className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
                    isSaved
                      ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>全數已存入比價簿</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>存入比價簿 ({batchResult.items.length}項)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Mobile Item List Cards */}
              <div className="divide-y divide-slate-800/80">
                {batchResult.items.map((item, idx) => (
                  <div key={idx} className="p-3.5 px-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0 pr-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white truncate">{item.item}</span>
                    </div>
                    <span className="text-sm sm:text-base font-bold font-mono text-emerald-400 shrink-0">
                      ${item.price.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Total Footer */}
              {typeof batchResult.totalPrice === 'number' && (
                <div className="bg-slate-950 p-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="font-bold text-slate-300 text-xs sm:text-sm">小票總額 TOTAL</span>
                  <span className="text-lg sm:text-xl font-black font-mono text-amber-400">
                    ${batchResult.totalPrice.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
