import React from 'react';
import { X, Smartphone, Share, PlusSquare, Check, ExternalLink, MessageSquare, Sparkles } from 'lucide-react';

interface IPhoneInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IPhoneInstallModal: React.FC<IPhoneInstallModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const currentUrl = window.location.origin + window.location.pathname;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsAppGuide = () => {
    const text = `🛒 *香港/台灣超市比價助手 App*\n\n家人推薦你將這個超實用比價工具加入 iPhone 主畫面：\n\n1️⃣ 在 iPhone 用 Safari 打開以下連結：\n${currentUrl}\n\n2️⃣ 點選 Safari 底部的 「分享」按鈕 [⬆️]\n3️⃣ 向下滑動選擇 「加入主畫面」 (Add to Home Screen)\n4️⃣ 點擊右上角 「新增」\n\n完成後主畫面就會出現比價 App 圖示，隨時隨地掃標籤即時比價！`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full text-slate-100 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3">
          <img
            src="/src/assets/images/grocery_price_wizard_icon_1785430302048.jpg"
            alt="格價精靈"
            className="w-12 h-12 rounded-2xl border border-rose-500/40 shadow-lg object-cover shrink-0"
          />
          <div>
            <h3 className="font-bold text-lg text-white flex items-center space-x-2">
              <span>「格價精靈」加到主畫面</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                iOS 原生圖示
              </span>
            </h3>
            <p className="text-xs text-slate-400">免下載 App Store，10秒化身「格價精靈」手機獨立 App</p>
          </div>
        </div>

        {/* Step-by-Step Visual Cards */}
        <div className="space-y-3 pt-1">
          {/* Step 1 */}
          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-start space-x-3">
            <div className="w-7 h-7 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center text-xs font-black shrink-0">
              1
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                <span>用 Safari 瀏覽器開啟</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                確保正在使用 iPhone 預設的 <strong className="text-amber-300">Safari 瀏覽器</strong> 打開此網址。
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-start space-x-3">
            <div className="w-7 h-7 rounded-xl bg-slate-800 text-rose-400 flex items-center justify-center text-xs font-black shrink-0">
              2
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                <span>點選 Safari 「分享」按鈕</span>
                <Share className="w-3.5 h-3.5 text-indigo-400" />
              </h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                點擊 Safari 畫面正下方工具列中央的 <strong className="text-indigo-300">「分享」圖標</strong>（正方形上方有箭頭 <span className="font-mono text-xs">⬆️</span>）。
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-start space-x-3">
            <div className="w-7 h-7 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center text-xs font-black shrink-0">
              3
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                <span>選擇 「加入主畫面」</span>
                <PlusSquare className="w-3.5 h-3.5 text-emerald-400" />
              </h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                選單出現後向下滑動，點選 <strong className="text-emerald-300">「加入主畫面」(Add to Home Screen)</strong>，然後點右上角 <strong className="text-white">「新增」</strong>。
              </p>
            </div>
          </div>
        </div>

        {/* Benefits Box */}
        <div className="bg-gradient-to-r from-rose-950/40 to-indigo-950/40 p-3.5 rounded-2xl border border-rose-500/20 space-y-1.5">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-rose-300">
            <Sparkles className="w-4 h-4" />
            <span>加到主畫面後的優點：</span>
          </div>
          <ul className="text-[11px] text-slate-300 space-y-1 list-disc list-inside">
            <li>全螢幕體驗，像從 App Store 下載的一樣順暢</li>
            <li>在超市直接點擊圖示即可開啟相機掃標籤</li>
            <li>家人分享連結點擊後可自動同步整合價格</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col space-y-2 pt-1">
          <button
            onClick={handleShareWhatsAppGuide}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-all"
          >
            <MessageSquare className="w-4 h-4 fill-white" />
            <span>用 WhatsApp 發送此教學給屋企人</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">已複製 App 網址！</span>
              </>
            ) : (
              <>
                <span>複製 App 網址以在 Safari 開啟</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
