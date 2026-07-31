import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON and large image payloads
app.use(express.json({ limit: '25mb' }));

// Helper to initialize Gemini SDK safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_PROMPT = `You are a specialized OCR and Vision AI assistant for a Hong Kong / Taiwan grocery price tracking app. Your task is to analyze photos of supermarket receipts, shelf price tags, or product packaging.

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

const BATCH_SYSTEM_PROMPT = `You are a specialized OCR and Vision AI assistant for a Hong Kong / Taiwan grocery price tracking app. Your task is to analyze photos of supermarket receipts containing multiple items.

Output Format:
Respond ONLY with a valid JSON object matching this schema. Do not include markdown code block formatting, extra text, or explanations.

JSON Schema:
{
  "store": "Store name (e.g., 惠康, 百佳, Donki, AEON, HKTVmall). If no store logo or name is visible, return \\"\\"",
  "items": [
    {
      "item": "Product name and size in Traditional Chinese (繁體中文)",
      "price": Number (unit price or item total in HKD/TWD)
    }
  ],
  "totalPrice": Number (Grand total if visible on receipt, otherwise sum of items)
}

Rules:
1. Always translate product names to Traditional Chinese (繁體中文).
2. Clean up product names: strip unnecessary promotion labels like 'HOT', 'NEW', '特價'. Keep brand, core product name, and spec.
3. Return numbers for prices, not strings.`;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Primary OCR endpoint matching exact request instructions
app.post('/api/ocr', async (req, res) => {
  try {
    const { image, mimeType } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Missing image payload' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Fallback mock mode if no API key is set yet
      return res.json({
        store: "惠康",
        item: "明治鮮奶 930ml",
        price: 22.9
      });
    }

    // Clean base64 string
    let base64Data = image;
    let imageMime = mimeType || 'image/jpeg';

    if (image.includes(';base64,')) {
      const parts = image.split(';base64,');
      imageMime = parts[0].replace('data:', '');
      base64Data = parts[1];
    }

    const imagePart = {
      inlineData: {
        mimeType: imageMime,
        data: base64Data,
      },
    };

    const promptPart = {
      text: "Analyze this image and extract store name, clean product name in Traditional Chinese with specifications, and calculated unit price.",
    };

    // Model fallback helper to try multiple models if quota is hit
    const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-3.6-flash'];
    let responseText = '';
    let lastError = null;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: { parts: [imagePart, promptPart] },
          config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                store: {
                  type: Type.STRING,
                  description: "Store name in HK/TW (e.g., 惠康, 百佳, Donki, AEON, HKTVmall) or empty string",
                },
                item: {
                  type: Type.STRING,
                  description: "Product name and size/specification in Traditional Chinese (e.g. 明治鮮奶 930ml)",
                },
                price: {
                  type: Type.NUMBER,
                  description: "Unit price as a number in HKD or TWD",
                },
              },
              required: ['store', 'item', 'price'],
            },
          },
        });
        responseText = response.text || '{}';
        break; // Success!
      } catch (err: any) {
        console.warn(`Model ${modelName} failed or quota hit:`, err.message || err);
        lastError = err;
      }
    }

    if (!responseText && lastError) {
      if (lastError.message?.includes('429') || lastError.message?.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'Google Gemini AI 免費額度暫時用完，請等待幾秒鐘後再試，或手動輸入商品資料。',
        });
      }
      throw lastError;
    }

    const rawText = responseText || '{}';
    let parsedJson;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      // Stripping markdown if any leaked
      const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedJson = JSON.parse(cleaned);
    }

    // Ensure price is a number
    if (typeof parsedJson.price === 'string') {
      parsedJson.price = parseFloat(parsedJson.price) || 0;
    }

    // Return the JSON response
    return res.json(parsedJson);
  } catch (error: any) {
    console.error('Error in /api/ocr:', error);
    return res.status(500).json({
      error: error.message || 'Failed to process vision OCR',
    });
  }
});

// Multi-item receipt scanning endpoint
app.post('/api/ocr-batch', async (req, res) => {
  try {
    const { image, mimeType } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Missing image payload' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        store: "百佳",
        items: [
          { item: "日本雞蛋 10隻", price: 14.0 },
          { item: "出前一丁麻油味即食麵 5包裝", price: 18.5 },
          { item: "維他奶原味荳奶 250ml x 6", price: 19.9 }
        ],
        totalPrice: 52.4
      });
    }

    let base64Data = image;
    let imageMime = mimeType || 'image/jpeg';

    if (image.includes(';base64,')) {
      const parts = image.split(';base64,');
      imageMime = parts[0].replace('data:', '');
      base64Data = parts[1];
    }

    const imagePart = {
      inlineData: {
        mimeType: imageMime,
        data: base64Data,
      },
    };

    const promptPart = {
      text: "Scan this supermarket receipt and extract all listed items, store name, and prices.",
    };

    const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-3.6-flash'];
    let responseText = '';
    let lastError = null;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: { parts: [imagePart, promptPart] },
          config: {
            systemInstruction: BATCH_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                store: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      item: { type: Type.STRING },
                      price: { type: Type.NUMBER },
                    },
                    required: ['item', 'price'],
                  },
                },
                totalPrice: { type: Type.NUMBER },
              },
              required: ['store', 'items'],
            },
          },
        });
        responseText = response.text || '{}';
        break;
      } catch (err: any) {
        console.warn(`Batch Model ${modelName} failed or quota hit:`, err.message || err);
        lastError = err;
      }
    }

    if (!responseText && lastError) {
      if (lastError.message?.includes('429') || lastError.message?.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'Google Gemini AI 免費額度暫時用完，請等待幾秒鐘後再試，或手動輸入商品資料。',
        });
      }
      throw lastError;
    }

    const rawText = responseText || '{}';
    let parsedJson;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedJson = JSON.parse(cleaned);
    }

    return res.json(parsedJson);
  } catch (error: any) {
    console.error('Error in /api/ocr-batch:', error);
    return res.status(500).json({
      error: error.message || 'Failed to process batch receipt OCR',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback HTML serving for SPA routes in dev mode
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        return next();
      }
      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
