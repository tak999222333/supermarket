import React, { useState } from 'react';
import { ScanHistoryItem } from '../types';
import {
  Search,
  Trash2,
  Download,
  Store,
  ArrowUpDown,
  Filter,
  Share2,
  Copy,
  Check,
  Upload,
  Users,
  MessageSquare,
  Link,
  Sparkles,
  FileText,
  FileJson,
  X,
  Smartphone
} from 'lucide-react';

interface PriceTrackerViewProps {
  historyItems: ScanHistoryItem[];
  onClearHistory: () => void;
  onDeleteItem: (id: string) => void;
  onImportItems: (items: ScanHistoryItem[]) => void;
  onOpenInstallGuide?: () => void;
}

export const PriceTrackerView: React.FC<PriceTrackerViewProps> = ({
  historyItems,
  onClearHistory,
  onDeleteItem,
  onImportItems,
  onOpenInstallGuide,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStore, setSelectedStore] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'price_asc' | 'price_desc'>('date');

  // Modals & Feedback
  const [showShareModal, setShowShareModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importInputText, setImportInputText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const stores = Array.from(new Set(historyItems.map((item) => item.store).filter(Boolean)));

  const filteredItems = historyItems
    .filter((item) => {
      const matchesSearch =
        item.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.store.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStore = selectedStore === 'ALL' || item.store === selectedStore;
      return matchesSearch && matchesStore;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime();
    });

  const totalItemsCount = historyItems.length;
  const avgPrice =
    totalItemsCount > 0
      ? historyItems.reduce((acc, cur) => acc + cur.price, 0) / totalItemsCount
      : 0;

  // iPhone-compatible JSON Blob Download & Copy Fallback
  const exportToJson = () => {
    try {
      const jsonStr = JSON.stringify(historyItems, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hktw_grocery_prices_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      // Fallback: Copy JSON text directly
      copyTextToClipboard(JSON.stringify(historyItems, null, 2), 'JSON 已複製到剪貼簿');
    }
  };

  // iPhone-compatible CSV Blob Download
  const exportToCsv = () => {
    try {
      const headers = ['Store', 'Item', 'Price', 'ScannedAt'];
      const rows = historyItems.map((i) => [
        `"${i.store.replace(/"/g, '""')}"`,
        `"${i.item.replace(/"/g, '""')}"`,
        i.price,
        `"${i.scannedAt}"`,
      ]);
      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `grocery_prices_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      // Fallback
      alert('CSV 生成失敗，請直接使用「複製 JSON」或「WhatsApp 分享」。');
    }
  };

  const copyTextToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  // Generate WhatsApp formatted share message
  const getWhatsAppShareText = () => {
    const shareLink = getFamilyShareLink();
    if (historyItems.length === 0) {
      return `🛒 *屋企超市 AI 特價比價助手*\n\n👉 點擊開啟比價 App：\n${shareLink}\n\n💡 *iPhone 安裝教學*：在 Safari 開啟連結 ➔ 點底部「分享 ⬆️」➔ 點「加入主畫面」即可當 App 隨時免費使用！`;
    }
    const itemsList = historyItems
      .slice(0, 10)
      .map((i) => `📍 [${i.store || '超市'}] ${i.item} : *$${i.price.toFixed(1)}*`)
      .join('\n');

    return `🛒 *屋企超市特價比價清單* (共${historyItems.length}項):\n\n${itemsList}\n\n👉 點擊開啟並自動同步比價簿：\n${shareLink}\n\n💡 *iPhone 安裝教學*：在 Safari 開啟 ➔ 點選底部「分享 ⬆️」➔ 點選「加入主畫面」即可化身手機 App！`;
  };

  const handleWhatsAppShare = () => {
    const text = getWhatsAppShareText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Generate compressed Family Share Link
  const getFamilyShareLink = () => {
    try {
      const payload = historyItems.map((i) => ({ s: i.store, i: i.item, p: i.price }));
      const base64 = btoa(encodeURIComponent(JSON.stringify(payload)));
      return `${window.location.origin}${window.location.pathname}#share=${base64}`;
    } catch (e) {
      return window.location.href;
    }
  };

  const handleCopyShareLink = () => {
    const link = getFamilyShareLink();
    copyTextToClipboard(link, '家庭專屬連結已複製！');
  };

  // Process manual import
  const handleProcessImport = () => {
    setImportError(null);
    if (!importInputText.trim()) {
      setImportError('請輸入 JSON 格式或分享的文字內容');
      return;
    }

    try {
      let parsed: any[] = [];
      const trimmed = importInputText.trim();
      
      // Try JSON parse
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        const json = JSON.parse(trimmed);
        parsed = Array.isArray(json) ? json : [json];
      } else {
        throw new Error('未發現有效的 JSON 陣列數據');
      }

      const formattedItems: ScanHistoryItem[] = parsed
        .map((p, idx) => ({
          id: `import-${Date.now()}-${idx}`,
          store: p.store || p.s || '分享超市',
          item: p.item || p.i || '分享商品',
          price: typeof p.price === 'number' ? p.price : parseFloat(p.p) || 0,
          scannedAt: new Date().toLocaleDateString('zh-HK') + ' 家人分享',
          sourceType: 'shelf_tag' as const,
          currency: 'HKD' as const,
        }))
        .filter((i) => i.item && i.price > 0);

      if (formattedItems.length === 0) {
        throw new Error('找不到有效的商品名稱與價格項目');
      }

      onImportItems(formattedItems);
      setShowImportModal(false);
      setImportInputText('');
    } catch (err: any) {
      setImportError(`解析失敗：${err.message || '格式不符'}`);
    }
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      {/* Toast Feedback */}
      {copiedText && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-amber-400 text-slate-950 px-4 py-2.5 rounded-full font-bold text-xs shadow-2xl flex items-center space-x-2 border border-amber-300">
          <Check className="w-4 h-4 text-slate-950" />
          <span>{copiedText}</span>
        </div>
      )}

      {/* Overview Stat Chips */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl space-y-0.5 text-center sm:text-left">
          <span className="text-[10px] sm:text-xs text-slate-400 font-semibold block">已追蹤</span>
          <div className="text-base sm:text-xl font-black text-white">{totalItemsCount} 件</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl space-y-0.5 text-center sm:text-left">
          <span className="text-[10px] sm:text-xs text-slate-400 font-semibold block">平均單價</span>
          <div className="text-base sm:text-xl font-black text-emerald-400 font-mono">${avgPrice.toFixed(1)}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl space-y-0.5 text-center sm:text-left">
          <span className="text-[10px] sm:text-xs text-slate-400 font-semibold block">超市門店</span>
          <div className="text-base sm:text-xl font-black text-amber-300">{stores.length || 1} 家</div>
        </div>
      </div>

      {/* Family Sharing Banner for iPhone */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-rose-950 border border-indigo-500/30 p-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-3 text-center sm:text-left">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shrink-0 mx-auto sm:mx-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm flex items-center justify-center sm:justify-start space-x-1.5">
              <span>家庭成員比價共享 (Family Sharing)</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30">
                iPhone 專屬
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              透過 WhatsApp 一鍵傳送比價清單給屋企人，或貼上家人分享的數據。
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto flex-wrap gap-y-2">
          {onOpenInstallGuide && (
            <button
              onClick={onOpenInstallGuide}
              className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 flex items-center justify-center space-x-1.5 transition-all min-h-[40px]"
            >
              <Smartphone className="w-4 h-4" />
              <span>加到 iPhone 主畫面</span>
            </button>
          )}

          <button
            onClick={handleWhatsAppShare}
            className="flex-1 sm:flex-initial px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/30 flex items-center justify-center space-x-1.5 transition-all min-h-[40px]"
          >
            <MessageSquare className="w-4 h-4 fill-white" />
            <span>WhatsApp 傳給家人</span>
          </button>

          <button
            onClick={() => setShowShareModal(true)}
            className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 flex items-center justify-center space-x-1.5 transition-all min-h-[40px]"
          >
            <Share2 className="w-4 h-4" />
            <span>生成連結/碼</span>
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 flex items-center justify-center space-x-1.5 transition-all min-h-[40px]"
          >
            <Upload className="w-4 h-4 text-amber-400" />
            <span>匯入家人紀錄</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜尋商品或超市 (鮮奶, 惠康)..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Filter Toolbar & iPhone Downloads */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-300">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedStore}
                onChange={(e) => setSelectedStore(e.target.value)}
                className="bg-transparent text-white text-xs focus:outline-none cursor-pointer"
              >
                <option value="ALL" className="bg-slate-900">所有超市</option>
                {stores.map((s) => (
                  <option key={s} value={s} className="bg-slate-900">
                    {s || '未指定'}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-1 bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-300">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-white text-xs focus:outline-none cursor-pointer"
              >
                <option value="date" className="bg-slate-900">最新時間</option>
                <option value="price_asc" className="bg-slate-900">價格由低至高</option>
                <option value="price_desc" className="bg-slate-900">價格由高至低</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* iPhone friendly direct JSON download */}
            <button
              onClick={exportToJson}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1"
              title="下載 JSON"
            >
              <FileJson className="w-3.5 h-3.5 text-rose-400" />
              <span>JSON 檔</span>
            </button>

            {/* iPhone friendly direct CSV download */}
            <button
              onClick={exportToCsv}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1"
              title="下載 CSV"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV 檔</span>
            </button>

            {/* Quick Copy JSON text fallback for iPhone */}
            <button
              onClick={() => copyTextToClipboard(JSON.stringify(historyItems, null, 2), '已複製純 JSON 文字')}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1"
              title="複製 JSON 文字"
            >
              <Copy className="w-3 h-3 text-amber-400" />
              <span>複製 JSON</span>
            </button>

            {historyItems.length > 0 && (
              <button
                onClick={onClearHistory}
                className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                title="清空紀錄"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main List / Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Store className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-slate-300 font-bold text-sm">尚無價格追蹤資料</p>
            <p className="text-xs text-slate-500">使用 iPhone 拍攝價錢牌即可自動存入此比價簿。</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredItems.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
                <div className="space-y-1 min-w-0 pr-3">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400/20 text-amber-300 rounded border border-amber-400/30 shrink-0">
                      {item.store || '超市'}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{item.scannedAt}</span>
                  </div>
                  <div className="text-sm font-bold text-white truncate">{item.item}</div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <span className="text-base sm:text-lg font-black font-mono text-emerald-400">
                    ${item.price.toFixed(1)}
                  </span>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5 text-slate-100 shadow-2xl relative">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <Share2 className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-lg text-white">家庭專屬比價共享</h3>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-300">
                只要將此專屬連結發送給家人，家人在 iPhone 打開即可一鍵載入你的最新比價簿：
              </p>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                <input
                  type="text"
                  readOnly
                  value={getFamilyShareLink()}
                  className="bg-transparent text-xs text-indigo-300 font-mono w-full focus:outline-none truncate"
                />
                <button
                  onClick={handleCopyShareLink}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shrink-0 flex items-center space-x-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>複製</span>
                </button>
              </div>

              <div className="pt-2 flex flex-col space-y-2">
                <button
                  onClick={handleWhatsAppShare}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2"
                >
                  <MessageSquare className="w-4 h-4 fill-white" />
                  <span>直接以 WhatsApp 分享整張價格表</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-4 text-slate-100 shadow-2xl relative">
            <button
              onClick={() => setShowImportModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <Upload className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-lg text-white">匯入家人分享的比價紀錄</h3>
            </div>

            <p className="text-xs text-slate-300">
              請在下方貼上家人傳給你的 JSON 數據或純文字內容：
            </p>

            <textarea
              rows={5}
              value={importInputText}
              onChange={(e) => setImportInputText(e.target.value)}
              placeholder='[{"store": "惠康", "item": "明治鮮奶 930ml", "price": 22.9}]'
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs font-mono text-emerald-400 focus:outline-none focus:border-amber-400"
            />

            {importError && (
              <p className="text-xs text-rose-400 font-semibold">{importError}</p>
            )}

            <div className="flex items-center space-x-3">
              <button
                onClick={handleProcessImport}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg"
              >
                確認匯入並整合至我的比價簿
              </button>
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

