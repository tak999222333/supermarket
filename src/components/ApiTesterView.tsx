import React, { useState } from 'react';
import { Code2, Terminal, Copy, Check, Play, FileJson, Sparkles } from 'lucide-react';

export const ApiTesterView: React.FC = () => {
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [testResponse, setTestResponse] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const exactSystemPrompt = `You are a specialized OCR and Vision AI assistant for a Hong Kong / Taiwan grocery price tracking app. Your task is to analyze photos of supermarket receipts, shelf price tags, or product packaging.

Output Format:
Respond ONLY with a valid JSON object matching this schema. Do not include markdown code block formatting (e.g. \`\`\`json), extra text, or explanations.

JSON Schema:
{
  "store": "Store name (e.g., 惠康, 百佳, Donki, AEON, HKTVmall). If no store logo or name is visible in the photo, return an empty string string \\"\\"",
  "item": "Product name and size/specification in Traditional Chinese (e.g., 明治鮮奶 930ml, 日本雞蛋 10隻)",
  "price": Number (The unit price in HKD/TWD. If the tag shows a bulk deal like '$30 for 2 items', calculate the average single unit price: 15.0. Otherwise, use the marked discount/sale price)
}

Rules:
1. Always translate product names to Traditional Chinese (繁體中文).
2. Clean up product names: strip unnecessary promotion labels like 'HOT', 'NEW', '特價'. Keep brand, core product name, and volume/weight/quantity.
3. If price is unclear, estimate based on the main price text. Always return a number, not a string.`;

  const curlExample = `curl -X POST "${window.location.origin}/api/ocr" \\
  -H "Content-Type: application/json" \\
  -d '{
    "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ..."
  }'`;

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(curlExample);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(exactSystemPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const runLiveTest = async () => {
    setIsTesting(true);
    try {
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        }),
      });
      const json = await res.json();
      setTestResponse(JSON.stringify(json, null, 2));
    } catch (e: any) {
      setTestResponse(JSON.stringify({ error: e.message }, null, 2));
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 p-6 rounded-2xl shadow-xl space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
          <Code2 className="w-3.5 h-3.5" />
          <span>API 測試與系統 Prompt 規範 (Developer & Test Interface)</span>
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          純 JSON 輸出規範與 API 端點說明
        </h2>
        <p className="text-sm text-slate-300">
          端點嚴格遵循 <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 font-mono text-xs">POST /api/ocr</code>，回應不包含 Markdown \`\`\`json 標籤，直接回傳符合 Schema 的純 JSON 物件。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* System Prompt Specs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-base flex items-center space-x-2">
              <FileJson className="w-5 h-5 text-rose-400" />
              <span>系統 Prompt 說明 (System Prompt)</span>
            </h3>
            <button
              onClick={handleCopyPrompt}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center space-x-1"
            >
              {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedPrompt ? '已複製' : '複製 Prompt'}</span>
            </button>
          </div>

          <pre className="bg-slate-950 p-4 rounded-xl text-slate-300 text-xs font-mono overflow-x-auto border border-slate-800 leading-relaxed max-h-80 whitespace-pre-wrap">
            {exactSystemPrompt}
          </pre>
        </div>

        {/* cURL Example & Interactive Test */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base flex items-center space-x-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                <span>cURL 請求範例</span>
              </h3>
              <button
                onClick={handleCopyCurl}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center space-x-1"
              >
                {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedCurl ? '已複製 cURL' : '複製 cURL'}</span>
              </button>
            </div>

            <pre className="bg-slate-950 p-4 rounded-xl text-emerald-400 text-xs font-mono overflow-x-auto border border-slate-800">
              {curlExample}
            </pre>
          </div>

          <div className="space-y-3 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">即時 API 端點實測</span>
              <button
                onClick={runLiveTest}
                disabled={isTesting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isTesting ? '測試中...' : '發送測試 POST /api/ocr'}</span>
              </button>
            </div>

            {testResponse && (
              <pre className="bg-slate-950 p-4 rounded-xl text-amber-300 text-xs font-mono overflow-x-auto border border-slate-800">
                {testResponse}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
