import React, { useState, useRef } from 'react';
import { SAMPLE_TAGS } from '../data/samples';
import { ScanResult, SampleImage } from '../types';
import { ResultCard } from './ResultCard';
import { compressImageForOcr } from '../utils/imageCompressor';
import {
  Upload,
  Camera,
  RotateCcw,
  Sparkles,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  ScanLine,
  Smartphone
} from 'lucide-react';

interface ScannerViewProps {
  onSaveToTracker: (result: ScanResult, imageUrl?: string) => void;
  savedItemIds: Set<string>;
}

export const ScannerView: React.FC<ScannerViewProps> = ({ onSaveToTracker, savedItemIds }) => {
  const [selectedPreset, setSelectedPreset] = useState<SampleImage | null>(SAMPLE_TAGS[0]);
  const [customImageDataUrl, setCustomImageDataUrl] = useState<string | null>(SAMPLE_TAGS[0].dataUrl);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [progressStep, setProgressStep] = useState<string>('');
  const [scanResult, setScanResult] = useState<ScanResult | null>(SAMPLE_TAGS[0].expectedResult);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const directCameraInputRef = useRef<HTMLInputElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Handle preset click
  const handleSelectPreset = (preset: SampleImage) => {
    stopCamera();
    setSelectedPreset(preset);
    setCustomImageDataUrl(preset.dataUrl);
    setScanResult(preset.expectedResult);
    setError(null);
  };

  // Handle local file upload or direct camera capture on iPhone
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    stopCamera();
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setError('圖片大小過大，請選擇小於 15MB 的照片');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setCustomImageDataUrl(dataUrl);
        setSelectedPreset(null);
        setScanResult(null);
        setError(null);
        // Auto trigger scan
        runOcrScan(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop handlers
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    stopCamera();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setCustomImageDataUrl(dataUrl);
        setSelectedPreset(null);
        setScanResult(null);
        setError(null);
        runOcrScan(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Camera start / stop / capture
  const startCamera = async () => {
    setSelectedPreset(null);
    setCustomImageDataUrl(null);
    setScanResult(null);
    setError(null);
    setCameraError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('相機無法開啟，建議使用「iPhone 後置相機」按鈕直接調用手機原生相機。');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setCustomImageDataUrl(dataUrl);
      stopCamera();
      runOcrScan(dataUrl);
    }
  };

  // Run Vision OCR request to server
  const runOcrScan = async (imageDataUrlToScan?: string) => {
    const rawTargetUrl = imageDataUrlToScan || customImageDataUrl;
    if (!rawTargetUrl) {
      setError('請先選擇範例標籤、上傳圖片或拍照');
      return;
    }

    setIsLoading(true);
    setError(null);
    setProgressStep('正在進行 iPhone 影像優化與壓縮...');

    try {
      const targetDataUrl = await compressImageForOcr(rawTargetUrl, 1600);
      setProgressStep('正在傳送影像至 Gemini 2.5 Flash Vision AI...');

      setTimeout(() => setProgressStep('正在辨識文字與轉換繁體中文 (繁體化)...'), 400);
      setTimeout(() => setProgressStep('正在清理品名關鍵字與計算單價...'), 900);

      const response = await fetch('/api/ocr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: targetDataUrl,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'AI 辨識服務回應失敗');
      }

      const data: ScanResult = await response.json();
      
      // Ensure result validity
      if (data && typeof data.price === 'number') {
        setScanResult(data);
      } else {
        throw new Error('辨識結果格式不符 JSON 規範');
      }
    } catch (err: any) {
      console.error('OCR scan failed:', err);
      setError(err.message || '連線至 AI 辨識服務時發生錯誤，請重試');
    } finally {
      setIsLoading(false);
      setProgressStep('');
    }
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      {/* Hidden File Inputs for iPhone native camera and gallery */}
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

      {/* iPhone Friendly Top Action Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-4 sm:p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-semibold">
            <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            <span>iPhone 快速對焦拍照模式</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Gemini 3.6 Vision</span>
        </div>

        {/* Primary Large Shutter Button for iPhone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={() => directCameraInputRef.current?.click()}
            className="w-full h-14 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-base rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center space-x-2.5 active:scale-95 transition-all cursor-pointer"
          >
            <Camera className="w-6 h-6 animate-pulse" />
            <span>iPhone 後置鏡頭拍攝標籤</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-14 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-2xl border border-slate-700 flex items-center justify-center space-x-2 active:scale-95 transition-all cursor-pointer"
          >
            <Upload className="w-5 h-5 text-indigo-400" />
            <span>從相簿選擇價錢牌相片</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sample Presets (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-4 sm:p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-xs sm:text-sm flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-rose-400" />
                <span>一鍵測試：港台超市特價標籤範例</span>
              </h3>
            </div>

            {/* Horizontal scroll on iPhone, vertical stack on desktop */}
            <div className="flex sm:flex-col space-x-2 sm:space-x-0 sm:space-y-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
              {SAMPLE_TAGS.filter((s) => s.type !== 'receipt').map((sample) => {
                const isSelected = selectedPreset?.id === sample.id;
                return (
                  <button
                    key={sample.id}
                    onClick={() => handleSelectPreset(sample)}
                    className={`shrink-0 w-64 sm:w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-rose-500/10 border-rose-500/50 text-white shadow-md'
                        : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="space-y-0.5 truncate pr-2">
                      <div className="font-bold text-xs text-rose-300 truncate">{sample.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">{sample.description}</div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-1 rounded border border-emerald-800 shrink-0">
                      ${sample.expectedResult.price.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Scanner Preview & Output (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Viewfinder Preview Box */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="bg-slate-900 border-2 border-dashed border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[280px] relative overflow-hidden group transition-all"
          >
            {/* Camera View */}
            {isCameraActive ? (
              <div className="w-full relative flex flex-col items-center space-y-4">
                <div className="relative w-full h-64 overflow-hidden rounded-xl border border-slate-700 bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {/* Scanner overlay viewfinder box */}
                  <div className="absolute inset-8 border-2 border-rose-500/80 rounded-xl pointer-events-none flex items-center justify-center">
                    <ScanLine className="w-full h-8 text-rose-500/60 animate-pulse" />
                    <span className="absolute top-2 left-2 text-[10px] bg-rose-600 text-white font-mono px-1.5 py-0.5 rounded">
                      對準價錢牌
                    </span>
                  </div>
                </div>

                <button
                  onClick={capturePhoto}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2"
                >
                  <Camera className="w-5 h-5" />
                  <span>拍攝即時照片並辨識</span>
                </button>
              </div>
            ) : customImageDataUrl ? (
              /* Display Image with Scanner Reticle Overlay */
              <div className="w-full flex flex-col items-center space-y-4">
                <div className="relative max-h-80 overflow-hidden rounded-xl border border-slate-800 shadow-2xl bg-slate-950 p-2 w-full flex justify-center">
                  <img
                    src={customImageDataUrl}
                    alt="Price tag preview"
                    className="max-h-72 object-contain rounded-lg"
                  />
                  {/* Visual Viewfinder Corners */}
                  <div className="absolute inset-4 border border-indigo-500/30 pointer-events-none rounded-lg">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-400"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-amber-400"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-amber-400"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-amber-400"></div>
                  </div>

                  {selectedPreset && (
                    <span className="absolute top-4 left-4 bg-slate-900/90 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-1 rounded-full font-semibold backdrop-blur-sm">
                      範例: {selectedPreset.store}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-3 w-full">
                  <button
                    onClick={() => runOcrScan()}
                    disabled={isLoading}
                    className="flex-1 py-3.5 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-600/25 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>辨識中...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>重新 AI 辨識</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setCustomImageDataUrl(null);
                      setSelectedPreset(null);
                      setScanResult(null);
                    }}
                    className="p-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors border border-slate-700"
                    title="重選相片"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Dropzone Prompt */
              <div
                onClick={() => directCameraInputRef.current?.click()}
                className="cursor-pointer text-center space-y-3 p-6"
              >
                <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-400 group-hover:scale-105 transition-transform">
                  <Camera className="w-7 h-7 text-rose-400" />
                </div>
                <div>
                  <p className="text-white font-bold text-base">點擊拍攝或選擇超市價錢牌照片</p>
                  <p className="text-xs text-slate-400 mt-1">專為 iPhone Safari 與行動裝置打造</p>
                </div>
              </div>
            )}

            {cameraError && (
              <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{cameraError}</span>
              </div>
            )}
          </div>

          {/* Loading Progress */}
          {isLoading && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3 text-center shadow-xl">
              <div className="inline-flex p-3 bg-indigo-500/10 rounded-full text-indigo-400 animate-pulse">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <div className="space-y-1">
                <h4 className="text-white font-bold text-sm sm:text-base">Gemini Vision AI 正在分析照片...</h4>
                <p className="text-xs text-amber-400 font-mono">{progressStep}</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs sm:text-sm flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-white">辨識未完成</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Result Output Card */}
          {scanResult && !isLoading && (
            <ResultCard
              result={scanResult}
              onSave={(res) => onSaveToTracker(res, customImageDataUrl || undefined)}
              isSaved={Boolean(
                scanResult && savedItemIds.has(`${scanResult.store}-${scanResult.item}-${scanResult.price}`)
              )}
            />
          )}
        </div>
      </div>
    </div>
  );
};
