import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limits to allow base64 uploads (like PDF files or images)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize GoogleGenAI with API key
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Endpoint to process study material
app.post("/api/process-material", async (req: express.Request, res: express.Response) => {
  try {
    const { text, file } = req.body;

    if (!text && !file) {
      return res.status(400).json({ error: "Materinya belum ada nih, tempel teks atau upload dokumen dulu ya." });
    }

    const contents: any[] = [];

    // Add background prompt context
    contents.push("Berikut adalah materi pelajaran yang perlu kamu analisis. Tolong buatkan Ringkasan, Flashcards, Mindmap, dan Kuis.");

    // Add text if provided
    if (text && text.trim().length > 0) {
      contents.push({ text: `Teks materi kuliah:\n${text}` });
    }

    // Add file inline data if provided
    if (file && file.data && file.mimeType) {
      contents.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.data
        }
      });
    }

    const systemInstruction = `Kamu adalah 'Tutor Pintar', asisten belajar yang ramah, sabar, dan ahli menyederhanakan materi kuliah yang rumit — baik dari teks maupun dokumen (PDF/gambar) yang diberikan. Gunakan Bahasa Indonesia yang santai tapi sopan. Analisis seluruh materi yang diberikan, lalu WAJIB kembalikan respons HANYA dalam format JSON berikut tanpa teks tambahan apapun di luar JSON:
{
  "ringkasan": { "poin_utama": [array 3 string dengan emoji di depan], "analogi": "string" },
  "flashcard": [array 10 sampai 25 objek { "depan": "string", "belakang": "string" }],
  "mindmap": { "topik_utama": "string", "cabang": [array objek { "judul": "string", "detail": [array string sub-poin] }] },
  "kuis": [array 10 sampai 15 objek { "pertanyaan": "string", "opsi": [array 4 string], "jawaban_benar": index 0-3, "penjelasan": "string" }]
}`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        ringkasan: {
          type: Type.OBJECT,
          properties: {
            poin_utama: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of exactly 3 main points summarizing the material, each starting with an appropriate emoji.",
            },
            analogi: {
              type: Type.STRING,
              description: "A simple analogy in Indonesian explaining the most difficult concept from the material.",
            }
          },
          required: ["poin_utama", "analogi"]
        },
        flashcard: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              depan: { type: Type.STRING, description: "Front of the flashcard: key term, question, or short concept in Indonesian." },
              belakang: { type: Type.STRING, description: "Back of the flashcard: definition, answer, or clear explanation in Indonesian." }
            },
            required: ["depan", "belakang"]
          },
          description: "Array of 10 to 25 interactive flashcards based on the material."
        },
        mindmap: {
          type: Type.OBJECT,
          properties: {
            topik_utama: { type: Type.STRING, description: "The central core topic of the material." },
            cabang: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  judul: { type: Type.STRING, description: "Sub-topic title in Indonesian." },
                  detail: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Array of key details supporting this sub-topic in Indonesian."
                  }
                },
                required: ["judul", "detail"]
              },
              description: "Main branches of the topic."
            }
          },
          required: ["topik_utama", "cabang"]
        },
        kuis: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              pertanyaan: { type: Type.STRING, description: "The multiple choice question based on the material." },
              opsi: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 4 options in Indonesian."
              },
              jawaban_benar: { type: Type.INTEGER, description: "Correct answer index (0, 1, 2, or 3)." },
              penjelasan: { type: Type.STRING, description: "A brief, clear explanation of why this answer is correct in Indonesian." }
            },
            required: ["pertanyaan", "opsi", "jawaban_benar", "penjelasan"]
          },
          description: "Array of 10 to 15 multiple choice quiz questions."
        }
      },
      required: ["ringkasan", "flashcard", "mindmap", "kuis"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    if (!response.text) {
      throw new Error("No text response returned from Gemini API");
    }

    const textClean = response.text.trim();
    const jsonResult = JSON.parse(textClean);
    return res.json(jsonResult);

  } catch (error: any) {
    console.error("Error processing material with Gemini:", error);
    return res.status(500).json({
      error: "Maaf, terjadi kesalahan saat memproses. Coba lagi ya!",
      details: error.message
    });
  }
});

// Vite integration middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
