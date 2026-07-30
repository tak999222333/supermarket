import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ScannerView } from './components/ScannerView';
import { BatchScannerView } from './components/BatchScannerView';
import { PriceTrackerView } from './components/PriceTrackerView';
import { ApiTesterView } from './components/ApiTesterView';
import { IPhoneInstallModal } from './components/IPhoneInstallModal';
import { ScanResult, ScanHistoryItem } from './types';
import { Sparkles, CheckCircle2 } from 'lucide-react';

const STORAGE_KEY = 'hktw_grocery_price_tracker_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<'single' | 'batch' | 'tracker' | 'api'>('single');
  const [historyItems, setHistoryItems] = useState<ScanHistoryItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  // Load saved items from localStorage on mount & check for URL family share hash
  useEffect(() => {
    let existingItems: ScanHistoryItem[] = [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        existingItems = JSON.parse(stored);
      } else {
        // Initial preset history item
        const initialItem: ScanHistoryItem = {
          id: 'preset-1',
          store: '惠康',
          item: '明治鮮奶 930ml',
          price: 22.9,
          scannedAt: new Date().toLocaleDateString('zh-HK') + ' 14:30',
          sourceType: 'shelf_tag',
          currency: 'HKD',
        };
        existingItems = [initialItem];
      }
    } catch (e) {
      console.error('Failed to parse saved price history:', e);
    }

    // Check if URL contains family share hash (#share=...)
    if (window.location.hash.includes('share=')) {
      try {
        const hashStr = window.location.hash.split('share=')[1];
        if (hashStr) {
          const jsonStr = decodeURIComponent(atob(hashStr));
          const parsed = JSON.parse(jsonStr);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const imported: ScanHistoryItem[] = parsed.map((p, idx) => ({
              id: `family-${Date.now()}-${idx}`,
              store: p.s || p.store || '家庭分享超市',
              item: p.i || p.item || '分享商品',
              price: typeof p.p === 'number' ? p.p : typeof p.price === 'number' ? p.price : 0,
              scannedAt: new Date().toLocaleDateString('zh-HK') + ' 家人分享',
              sourceType: 'shelf_tag' as const,
              currency: 'HKD' as const,
            }));

            // Merge deduplicated
            const existingKeys = new Set(existingItems.map((i) => `${i.store}-${i.item}-${i.price}`));
            const uniqueImported = imported.filter((i) => !existingKeys.has(`${i.store}-${i.item}-${i.price}`));
            
            const merged = [...uniqueImported, ...existingItems];
            existingItems = merged;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            setActiveTab('tracker');
            setTimeout(() => {
              showToast(`🎉 成功整合家人分享的 ${uniqueImported.length} 項超市特價紀錄！`);
            }, 600);

            // Clean hash from URL
            window.history.replaceState(null, '', window.location.pathname);
          }
        }
      } catch (err) {
        console.error('Failed to parse shared family hash:', err);
      }
    }

    setHistoryItems(existingItems);
  }, []);

  // Save items to localStorage whenever historyItems changes
  const saveToLocalStorage = (items: ScanHistoryItem[]) => {
    setHistoryItems(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Save single scan result
  const handleSaveToTracker = (result: ScanResult, imageUrl?: string) => {
    const newItem: ScanHistoryItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      store: result.store,
      item: result.item,
      price: result.price,
      scannedAt: new Date().toLocaleDateString('zh-HK') + ' ' + new Date().toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit' }),
      sourceType: 'shelf_tag',
      imageUrl,
      currency: 'HKD',
    };

    const updated = [newItem, ...historyItems];
    saveToLocalStorage(updated);
    showToast(`已成功將「${result.item}」($${result.price.toFixed(1)}) 寫入價格追蹤簿！`);
  };

  // Save batch scan results
  const handleSaveBatchToTracker = (store: string, items: Array<{ item: string; price: number }>) => {
    const nowStr = new Date().toLocaleDateString('zh-HK') + ' ' + new Date().toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit' });
    const newItems: ScanHistoryItem[] = items.map((it, idx) => ({
      id: `batch-${Date.now()}-${idx}`,
      store,
      item: it.item,
      price: it.price,
      scannedAt: nowStr,
      sourceType: 'receipt',
      currency: 'HKD',
    }));

    const updated = [...newItems, ...historyItems];
    saveToLocalStorage(updated);
    showToast(`已成功將小票 ${items.length} 項商品全數寫入價格追蹤簿！`);
  };

  const handleDeleteItem = (id: string) => {
    const updated = historyItems.filter((i) => i.id !== id);
    saveToLocalStorage(updated);
    showToast('已刪除指定價格紀錄');
  };

  const handleClearHistory = () => {
    if (window.confirm('確定要清空所有追蹤價格紀錄嗎？')) {
      saveToLocalStorage([]);
      showToast('已清空價格追蹤紀錄');
    }
  };

  const handleImportItems = (newItems: ScanHistoryItem[]) => {
    const existingKeys = new Set(historyItems.map((i) => `${i.store}-${i.item}-${i.price}`));
    const uniqueNew = newItems.filter((i) => !existingKeys.has(`${i.store}-${i.item}-${i.price}`));
    const updated = [...uniqueNew, ...historyItems];
    saveToLocalStorage(updated);
    showToast(`成功匯入 ${uniqueNew.length} 項家人分享的價格紀錄！`);
  };

  // Set of saved item identifiers for instant duplicate check
  const savedItemIds = new Set(historyItems.map((i) => `${i.store}-${i.item}-${i.price}`));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      {/* Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={historyItems.length}
        onOpenInstallGuide={() => setShowInstallGuide(true)}
      />

      {/* iPhone Install Guide Modal */}
      <IPhoneInstallModal isOpen={showInstallGuide} onClose={() => setShowInstallGuide(false)} />

      {/* Notification Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-2 border border-emerald-400/30 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'single' && (
          <ScannerView onSaveToTracker={handleSaveToTracker} savedItemIds={savedItemIds} />
        )}

        {activeTab === 'batch' && (
          <BatchScannerView onSaveBatchToTracker={handleSaveBatchToTracker} />
        )}

        {activeTab === 'tracker' && (
          <PriceTrackerView
            historyItems={historyItems}
            onClearHistory={handleClearHistory}
            onDeleteItem={handleDeleteItem}
            onImportItems={handleImportItems}
            onOpenInstallGuide={() => setShowInstallGuide(true)}
          />
        )}

        {activeTab === 'api' && <ApiTesterView />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/80 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-rose-400" />
            <span>香港 / 台灣超市標籤 Vision AI 助手 · Powered by Gemini 3.6 Flash</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>支援 惠康 · 百佳 · Donki · AEON · HKTVmall · 全聯</span>
            <button onClick={() => setActiveTab('api')} className="hover:text-slate-300 underline">
              API 規範 JSON
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
