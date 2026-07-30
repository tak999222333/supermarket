import { SampleImage } from '../types';

// Helper to convert SVG text into base64 Data URL for instant sample loading
function svgToDataUrl(svgString: string): string {
  const encoded = encodeURIComponent(svgString);
  return `data:image/svg+xml;utf8,${encoded}`;
}

export const SAMPLE_TAGS: SampleImage[] = [
  {
    id: 'wellcome-milk',
    title: '惠康 Wellcome - 明治鮮奶 930ml',
    description: '特價標籤 (HOT / 特價) 惠康 930ml 鮮奶標籤',
    store: '惠康',
    type: 'shelf_tag',
    expectedResult: {
      store: '惠康',
      item: '明治鮮奶 930ml',
      price: 22.9,
    },
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="500" height="320" viewBox="0 0 500 320">
        <rect width="100%" height="100%" fill="#fff" rx="16"/>
        <rect x="0" y="0" width="500" height="70" fill="#d32f2f"/>
        <text x="20" y="48" font-family="'Noto Sans TC', sans-serif" font-weight="900" font-size="36" fill="#fff">惠康 Wellcome</text>
        <rect x="360" y="15" width="120" height="40" fill="#ffeb3b" rx="20"/>
        <text x="420" y="42" font-family="sans-serif" font-weight="bold" font-size="20" fill="#d32f2f" text-anchor="middle">HOT 特價</text>

        <text x="25" y="125" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="28" fill="#111">MEIJI 明治 100% 鮮牛奶 930ml</text>
        <text x="25" y="160" font-family="'Noto Sans TC', sans-serif" font-size="18" fill="#666">原產地: 日本技術 / 產地直達</text>

        <rect x="25" y="180" width="450" height="2" fill="#eee"/>

        <text x="25" y="250" font-family="sans-serif" font-size="24" fill="#333" font-weight="bold">特價 HK$</text>
        <text x="140" y="275" font-family="Impact, sans-serif" font-size="90" fill="#d32f2f">22.9</text>
        <text x="360" y="230" font-family="'Noto Sans TC', sans-serif" font-size="16" fill="#888">原價: HK$ 28.5</text>
        <text x="360" y="255" font-family="'Noto Sans TC', sans-serif" font-size="14" fill="#388e3c">省 $5.6 (20% OFF)</text>
        <rect x="25" y="290" width="200" height="15" fill="#333" opacity="0.8"/>
      </svg>
    `),
  },
  {
    id: 'parknshop-eggs',
    title: '百佳 PARKnSHOP - 日本雞蛋 10隻 (買2件 $28.0)',
    description: '組合特價 (2件 $28) 自動計算平均單價 $14.0',
    store: '百佳',
    type: 'shelf_tag',
    expectedResult: {
      store: '百佳',
      item: '日本雞蛋 10隻',
      price: 14.0,
    },
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="500" height="320" viewBox="0 0 500 320">
        <rect width="100%" height="100%" fill="#f8fafc" rx="16" stroke="#0284c7" stroke-width="6"/>
        <rect x="0" y="0" width="500" height="65" fill="#0284c7"/>
        <text x="20" y="45" font-family="'Noto Sans TC', sans-serif" font-weight="900" font-size="34" fill="#ffeb3b">百佳 PARKnSHOP</text>

        <text x="25" y="115" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="26" fill="#0f172a">日本白蛋/新農場特大雞蛋 10隻裝</text>
        <rect x="25" y="130" width="100" height="30" fill="#ef4444" rx="6"/>
        <text x="75" y="151" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="16" fill="#fff" text-anchor="middle">超值多買</text>

        <rect x="25" y="175" width="450" height="110" fill="#fef08a" rx="12" stroke="#eab308" stroke-width="2"/>
        <text x="45" y="215" font-family="'Noto Sans TC', sans-serif" font-size="22" fill="#1e293b" font-weight="bold">任選 2 件</text>
        <text x="160" y="250" font-family="Impact, sans-serif" font-size="76" fill="#b91c1c">$30.0</text>
        <text x="350" y="220" font-family="'Noto Sans TC', sans-serif" font-size="18" fill="#475569">平均每件</text>
        <text x="350" y="255" font-family="Impact, sans-serif" font-size="42" fill="#0284c7">$15.0</text>
      </svg>
    `),
  },
  {
    id: 'donki-ramen',
    title: 'Don Don Donki - 出前一丁麻油味 5包裝',
    description: '驚安殿堂 特價標籤 日系黑底手繪風格標籤',
    store: 'Donki',
    type: 'shelf_tag',
    expectedResult: {
      store: 'Donki',
      item: '出前一丁麻油味即食麵 5包裝',
      price: 18.5,
    },
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="500" height="320" viewBox="0 0 500 320">
        <rect width="100%" height="100%" fill="#18181b" rx="16"/>
        <rect x="0" y="0" width="500" height="60" fill="#e11d48"/>
        <text x="25" y="42" font-family="'Noto Sans TC', sans-serif" font-weight="900" font-size="32" fill="#ffeb3b">DON DON DONKI 驚安殿堂</text>

        <text x="25" y="115" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="26" fill="#fff">日清 出前一丁麻油味即食麵 (5包裝)</text>
        <text x="25" y="145" font-family="sans-serif" font-size="16" fill="#a1a1aa">NISSIN Sesame Oil Instant Noodles 5P</text>

        <rect x="25" y="170" width="450" height="120" fill="#facc15" rx="12"/>
        <text x="45" y="210" font-family="'Noto Sans TC', sans-serif" font-weight="900" font-size="28" fill="#000">情熱價格 !</text>
        <text x="190" y="255" font-family="Impact, sans-serif" font-size="80" fill="#991b1b">$18.5</text>
        <text x="380" y="270" font-family="sans-serif" font-size="18" fill="#000" font-weight="bold">HKD</text>
      </svg>
    `),
  },
  {
    id: 'hktvmall-juice',
    title: 'HKTVmall - Kagome 野菜生活綜合果汁 720ml',
    description: '電商超市標籤 清除 NEW 特價字樣',
    store: 'HKTVmall',
    type: 'packaging',
    expectedResult: {
      store: 'HKTVmall',
      item: 'Kagome 野菜生活綜合果汁 720ml',
      price: 24.0,
    },
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="500" height="320" viewBox="0 0 500 320">
        <rect width="100%" height="100%" fill="#f0fdf4" rx="16" stroke="#16a34a" stroke-width="4"/>
        <rect x="0" y="0" width="500" height="65" fill="#16a34a"/>
        <text x="20" y="44" font-family="'Noto Sans TC', sans-serif" font-weight="900" font-size="34" fill="#fff">HKTVmall 網購超市</text>

        <text x="25" y="115" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="24" fill="#14532d">Kagome 可果美 野菜生活100 綜合蔬果汁 720ml</text>
        <rect x="25" y="135" width="80" height="28" fill="#f97316" rx="14"/>
        <text x="65" y="154" font-family="sans-serif" font-size="14" fill="#fff" font-weight="bold" text-anchor="middle">NEW 新品</text>

        <rect x="25" y="180" width="450" height="110" fill="#ffffff" rx="12" stroke="#bbf7d0" stroke-width="2"/>
        <text x="50" y="220" font-family="'Noto Sans TC', sans-serif" font-size="18" fill="#166534">VIP 獨享優惠價</text>
        <text x="50" y="265" font-family="Impact, sans-serif" font-size="70" fill="#15803d">$24.0</text>
      </svg>
    `),
  },
  {
    id: 'receipt-multi',
    title: '全聯 / AEON 超市小票 receipt (多項商品)',
    description: '收據小票 OCR 測試 Multi-Item Receipt',
    store: 'AEON',
    type: 'receipt',
    expectedResult: {
      store: 'AEON',
      item: 'AEON 購物小票 (含 日本雞蛋, 鮮奶, 即食麵)',
      price: 61.4,
    },
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="500" height="420" viewBox="0 0 500 420">
        <rect width="100%" height="100%" fill="#fefce8" rx="8" stroke="#cbd5e1" stroke-width="2"/>
        <text x="250" y="45" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="28" fill="#0f172a" text-anchor="middle">AEON STYLE 康怡店</text>
        <text x="250" y="70" font-family="sans-serif" font-size="14" fill="#64748b" text-anchor="middle">2026-07-30 14:22  機台:04 單號:8842</text>
        <line x1="30" y1="85" x2="470" y2="85" stroke="#94a3b8" stroke-dasharray="6,6"/>

        <text x="40" y="120" font-family="'Noto Sans TC', sans-serif" font-size="20" fill="#1e293b">1. 明治鮮奶 930ml</text>
        <text x="440" y="120" font-family="monospace" font-size="20" fill="#1e293b" text-anchor="end">$22.9</text>

        <text x="40" y="160" font-family="'Noto Sans TC', sans-serif" font-size="20" fill="#1e293b">2. 日本白雞蛋 10隻裝</text>
        <text x="440" y="160" font-family="monospace" font-size="20" fill="#1e293b" text-anchor="end">$20.0</text>

        <text x="40" y="200" font-family="'Noto Sans TC', sans-serif" font-size="20" fill="#1e293b">3. 出前一丁麻油味 5包</text>
        <text x="440" y="200" font-family="monospace" font-size="20" fill="#1e293b" text-anchor="end">$18.5</text>

        <line x1="30" y1="230" x2="470" y2="230" stroke="#94a3b8" stroke-dasharray="6,6"/>

        <text x="40" y="270" font-family="'Noto Sans TC', sans-serif" font-weight="bold" font-size="24" fill="#0f172a">總計 TOTAL</text>
        <text x="440" y="270" font-family="Impact, monospace" font-size="36" fill="#be123c" text-anchor="end">$61.4</text>
        <text x="40" y="310" font-family="'Noto Sans TC', sans-serif" font-size="16" fill="#64748b">八達通卡號 / Octopus Paid: $61.4</text>
        <text x="250" y="370" font-family="'Noto Sans TC', sans-serif" font-size="16" fill="#64748b" text-anchor="middle">多謝惠顧 歡迎再次光臨 Thank You!</text>
      </svg>
    `),
  },
];
