import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Sparkles, 
  UploadCloud, 
  Trash2, 
  AlertCircle, 
  Layers, 
  HelpCircle, 
  GitFork, 
  Brain,
  Info,
  CheckCircle,
  XCircle,
  ArrowRight,
  FileText,
  Clock
} from "lucide-react";
import { ProcessedMaterial } from "./types";
import RingkasanView from "./components/RingkasanView";
import FlashcardView from "./components/FlashcardView";
import MindmapView from "./components/MindmapView";
import KuisView from "./components/KuisView";

type InputTab = "text" | "document";
type OutputTab = "ringkasan" | "flashcard" | "mindmap" | "kuis";

interface UploadedFileState {
  name: string;
  mimeType: string;
  data: string; // pure base64
}

export default function App() {
  // Input states
  const [activeInputTab, setActiveInputTab] = useState<InputTab>("text");
  const [textInput, setTextInput] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<UploadedFileState | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Application flow states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedMaterial | null>(null);
  const [activeOutputTab, setActiveOutputTab] = useState<OutputTab>("ringkasan");

  // Handle drag and drop files
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (fileObj: File) => {
    if (fileObj.size > 10 * 1024 * 1024) {
      setError("Ukuran file terlalu besar, maksimal 10MB ya.");
      setUploadedFile(null);
      return;
    }

    // Check file type: standard PDFs or images
    const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(fileObj.type)) {
      setError("Format file tidak didukung. Harap upload dokumen PDF atau Gambar (PNG/JPEG).");
      setUploadedFile(null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      const commaIndex = base64Data.indexOf(",");
      const pureBase64 = commaIndex !== -1 ? base64Data.slice(commaIndex + 1) : base64Data;

      setUploadedFile({
        name: fileObj.name,
        mimeType: fileObj.type,
        data: pureBase64
      });
      setError(null);
    };
    reader.onerror = () => {
      setError("Gagal membaca file. Silakan coba file lain.");
    };
    reader.readAsDataURL(fileObj);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit materials to backend API
  const handleProcessMaterial = async () => {
    setError(null);

    const hasText = activeInputTab === "text" && textInput.trim().length > 0;
    const hasFile = activeInputTab === "document" && uploadedFile !== null;

    if (!hasText && !hasFile) {
      setError("Materinya belum ada nih, tempel teks atau upload dokumen dulu ya.");
      return;
    }

    setIsLoading(true);

    try {
      const payload: { text?: string; file?: UploadedFileState } = {};
      if (activeInputTab === "text") {
        payload.text = textInput;
      } else {
        payload.file = uploadedFile!;
      }

      const response = await fetch("/api/process-material", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Maaf, terjadi kesalahan saat memproses. Coba lagi ya!");
      }

      const dataResult = await response.json();
      setResult(dataResult);
      setActiveOutputTab("ringkasan");
    } catch (err: any) {
      setError(err.message || "Maaf, terjadi kesalahan saat memproses. Coba lagi ya!");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset function to process another material
  const handleReset = () => {
    setTextInput("");
    setUploadedFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800" id="study-buddy-root">
      
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-30 shadow-2xs shrink-0" id="app-header">
        <div className="flex items-center gap-3">
          <div className="flex gap-1" id="logo-dots">
            <div className="w-3.5 h-3.5 rounded-full bg-[#4285F4] animate-pulse"></div>
            <div className="w-3.5 h-3.5 rounded-full bg-[#EA4335]"></div>
            <div className="w-3.5 h-3.5 rounded-full bg-[#FBBC05]"></div>
            <div className="w-3.5 h-3.5 rounded-full bg-[#34A853]"></div>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 font-display">AI Study Buddy</h1>
            <p className="text-[10px] md:text-xs text-slate-500 font-semibold uppercase tracking-wider">Tutor Pintar Mahasiswa</p>
          </div>
        </div>

        {result && (
          <motion.button
            onClick={handleReset}
            className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 active:bg-slate-100 transition-all duration-200 text-slate-600 flex items-center gap-1.5 cursor-pointer"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            id="btn-header-reset"
          >
            Proses Materi Lain
          </motion.button>
        )}
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col md:flex-row gap-6 overflow-hidden" id="app-main">
        
        {/* INPUT STATE (No results yet) */}
        {!result ? (
          <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-6 mt-2 md:mt-8" id="input-workflow-container">
            {/* Left Box: Controls & Help */}
            <div className="w-full md:w-[340px] flex flex-col gap-4 shrink-0" id="input-sidebar">
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col gap-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <Brain className="w-5 h-5" />
                  </span>
                  <h2 className="font-display font-bold text-slate-800 text-base md:text-lg">Belajar Lebih Cepat</h2>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  Sediakan catatan kuliah, teks textbook, atau dokumen PDF/Foto slide catatamu. AI Study Buddy akan menghasilkan Ringkasan interaktif, Flashcard hafalan, Mindmap konsep, serta Kuis evaluasi instan!
                </p>

                <div className="h-px bg-slate-100 my-1"></div>

                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold text-xs mt-0.5">✔</span>
                    <span className="text-xs text-slate-600"><strong>Dukungan Multimodal:</strong> Gambar slide, diagram, atau tulisan tangan.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold text-xs mt-0.5">✔</span>
                    <span className="text-xs text-slate-600"><strong>Meringkas Otomatis:</strong> Fokus pada poin kunci paling esensial.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold text-xs mt-0.5">✔</span>
                    <span className="text-xs text-slate-600"><strong>Kuis Interaktif:</strong> Uji hafalan dengan sistem jawaban cepat.</span>
                  </div>
                </div>
              </div>

              {/* Informational Card */}
              <div className="bg-[#E8F0FE] p-4 rounded-2xl border border-blue-100 flex gap-2.5 items-start shadow-2xs" id="tips-banner">
                <Info className="w-5 h-5 text-[#1967D2] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-[#1967D2] uppercase tracking-wider mb-0.5">Tips Belajar</h4>
                  <p className="text-[11px] text-[#1967D2] leading-normal font-medium">
                    Kamu bisa mengunggah foto catatan kuliah tulisan tangan atau dokumen materi format PDF untuk dianalisis langsung oleh Tutor Pintar.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Box: File Upload / Text area */}
            <div className="flex-1 bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col justify-between min-h-[460px]" id="input-workspace">
              <div className="space-y-5">
                {/* Custom Tabs */}
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200/50" id="input-tabs">
                  <button
                    onClick={() => { setActiveInputTab("text"); setError(null); }}
                    className={`flex-1 py-2 text-center text-xs md:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                      activeInputTab === "text"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                    id="btn-tab-text"
                  >
                    📝 Tempel Teks
                  </button>
                  <button
                    onClick={() => { setActiveInputTab("document"); setError(null); }}
                    className={`flex-1 py-2 text-center text-xs md:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                      activeInputTab === "document"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                    id="btn-tab-doc"
                  >
                    📂 Upload Dokumen
                  </button>
                </div>

                {/* Error Banner */}
                {error && (
                  <motion.div
                    className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-xs md:text-sm flex items-start gap-2.5"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    id="error-banner"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {/* Input Workspace Canvas */}
                <div className="flex-1 min-h-[220px]" id="input-fields-container">
                  {activeInputTab === "text" ? (
                    <div className="flex flex-col h-full space-y-1.5" id="input-text-area">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Teks Materi Kuliah</label>
                      <textarea
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Tempel materi kuliahmu di sini... (Misal: Catatan biologi tentang fotosintesis, teori ekonomi, rumus fisika, dll.)"
                        className="w-full flex-1 min-h-[200px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#4285F4] focus:border-transparent text-slate-700 text-sm leading-relaxed transition-all"
                        id="textarea-materi"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col h-full space-y-1.5" id="input-file-area">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Dokumen atau Gambar Materi</label>
                      
                      {!uploadedFile ? (
                        <div
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`flex-1 min-h-[200px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer ${
                            dragActive
                              ? "border-[#4285F4] bg-blue-50/50"
                              : "border-slate-300 bg-slate-50 hover:bg-slate-100/50"
                          }`}
                          id="dropzone"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf,image/png,image/jpeg,image/jpg,image/webp"
                            onChange={handleFileSelect}
                            className="hidden"
                            id="file-input-element"
                          />
                          <UploadCloud className="w-10 h-10 text-slate-400 mb-2.5" />
                          <p className="text-xs md:text-sm font-semibold text-slate-700">
                            Tarik & Lepas file di sini, atau klik untuk memilih
                          </p>
                          <p className="text-[10px] md:text-xs text-slate-400 mt-1">
                            Mendukung PDF atau Gambar (Maks. 10MB)
                          </p>
                        </div>
                      ) : (
                        <div className="p-5 border border-emerald-100 bg-emerald-50/50 rounded-xl flex items-center justify-between shadow-2xs" id="file-ready-banner">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="overflow-hidden">
                              <p className="text-xs md:text-sm font-semibold text-slate-800 truncate max-w-[240px] md:max-w-md">
                                {uploadedFile.name}
                              </p>
                              <p className="text-[10px] text-emerald-600 font-medium">
                                Siap dianalisis
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={handleRemoveFile}
                            className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                            title="Hapus File"
                            id="btn-remove-file"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button Area */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end" id="submit-bar">
                <button
                  onClick={handleProcessMaterial}
                  disabled={isLoading}
                  className={`w-full md:w-auto px-8 py-3 bg-[#4285F4] text-white rounded-xl font-bold hover:brightness-110 active:brightness-95 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer ${
                    isLoading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                  id="btn-process-material"
                >
                  {isLoading ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" /> Sedang Menganalisis...
                    </>
                  ) : (
                    <>
                      Proses Materi <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          
          /* OUTPUT RESULT WORKSPACE (AI has finished parsing) */
          <div className="w-full flex flex-col md:flex-row gap-6 h-full" id="result-workflow-container">
            
            {/* Left Box: Active Document Specs */}
            <div className="w-full md:w-[280px] shrink-0 flex flex-col gap-4" id="result-sidebar">
              <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Materi Aktif</span>
                
                {uploadedFile ? (
                  <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-2 rounded-xl border border-emerald-100 mb-4 overflow-hidden">
                    <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-semibold truncate flex-1">{uploadedFile.name}</span>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 mb-4 line-clamp-3 leading-relaxed">
                    {textInput}
                  </div>
                )}

                <div className="space-y-2 mt-4 pt-4 border-t border-slate-100">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Status Tutor</div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-[#34A853]"></span>
                    <span>Tutor Pintar Aktif</span>
                  </div>
                </div>

                <div className="mt-5">
                  <button
                    onClick={handleReset}
                    className="w-full py-2.5 px-4 text-xs font-bold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/75 rounded-xl border border-slate-200/55 transition-all text-center block cursor-pointer"
                    id="btn-sidebar-reset"
                  >
                    Ganti Materi Kuliah
                  </button>
                </div>
              </div>

              {/* Student encouragement tip */}
              <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 shadow-2xs">
                <span className="text-xs font-bold text-indigo-800 block mb-1">💪 Tips Belajar</span>
                <p className="text-[11px] text-slate-600 leading-normal">
                  Selesaikan kuis untuk mengunci hafalanmu, lalu lihat analogi di tab ringkasan jika bingung memahami konsep.
                </p>
              </div>
            </div>

            {/* Right Box: Main content view container */}
            <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden min-h-[500px]" id="result-workspace">
              
              {/* Output Tab Control */}
              <nav className="flex border-b border-slate-100 overflow-x-auto shrink-0 bg-slate-50/60 scrollbar-none" id="output-tabs">
                <button
                  onClick={() => setActiveOutputTab("ringkasan")}
                  className={`px-5 md:px-7 py-4 text-xs md:text-sm font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeOutputTab === "ringkasan"
                      ? "text-[#4285F4] border-[#4285F4] bg-white"
                      : "text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100/30"
                  }`}
                  id="btn-result-tab-summary"
                >
                  📝 Ringkasan
                </button>
                <button
                  onClick={() => setActiveOutputTab("flashcard")}
                  className={`px-5 md:px-7 py-4 text-xs md:text-sm font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeOutputTab === "flashcard"
                      ? "text-[#4285F4] border-[#4285F4] bg-white"
                      : "text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100/30"
                  }`}
                  id="btn-result-tab-flashcard"
                >
                  🗂️ Flashcard
                </button>
                <button
                  onClick={() => setActiveOutputTab("mindmap")}
                  className={`px-5 md:px-7 py-4 text-xs md:text-sm font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeOutputTab === "mindmap"
                      ? "text-[#4285F4] border-[#4285F4] bg-white"
                      : "text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100/30"
                  }`}
                  id="btn-result-tab-mindmap"
                >
                  🧠 Mindmap
                </button>
                <button
                  onClick={() => setActiveOutputTab("kuis")}
                  className={`px-5 md:px-7 py-4 text-xs md:text-sm font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeOutputTab === "kuis"
                      ? "text-[#4285F4] border-[#4285F4] bg-white"
                      : "text-slate-500 hover:text-slate-700 border-transparent hover:bg-slate-100/30"
                  }`}
                  id="btn-result-tab-kuis"
                >
                  ❓ Kuis
                </button>
              </nav>

              {/* Dynamic View Loader */}
              <div className="flex-1 p-5 md:p-8 overflow-y-auto" id="output-content-stage">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeOutputTab}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    {activeOutputTab === "ringkasan" && result && (
                      <RingkasanView data={result.ringkasan} />
                    )}

                    {activeOutputTab === "flashcard" && result && (
                      <FlashcardView data={result.flashcard} />
                    )}

                    {activeOutputTab === "mindmap" && result && (
                      <MindmapView data={result.mindmap} />
                    )}

                    {activeOutputTab === "kuis" && result && (
                      <KuisView data={result.kuis} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* FULL PAGE LOADER OVERLAY */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            id="loading-overlay"
          >
            <motion.div
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-slate-100 flex flex-col items-center"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.4 }}
            >
              {/* Pulsing colored loader */}
              <div className="flex gap-2 mb-6" id="loader-animation">
                <div className="w-4 h-4 rounded-full bg-[#4285F4] animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-4 h-4 rounded-full bg-[#EA4335] animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-4 h-4 rounded-full bg-[#FBBC05] animate-bounce"></div>
                <div className="w-4 h-4 rounded-full bg-[#34A853] animate-bounce [animation-delay:0.15s]"></div>
              </div>

              <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Sedang menganalisis materimu...</h3>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed font-sans">
                Tutor Pintar sedang mengekstrak poin kunci, merancang flashcards, menyusun kuis, dan menggambar peta pikiran terbaik untukmu.
              </p>

              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-6 overflow-hidden">
                <motion.div 
                  className="bg-[#4285F4] h-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 15, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER */}
      <footer className="px-6 py-4 bg-white border-t border-slate-200 flex flex-col md:flex-row justify-between items-center text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest gap-2 shrink-0 mt-auto" id="app-footer">
        <span>Status: Siap Membantu</span>
        <span>Dibuat dengan ❤️ untuk Mahasiswa Indonesia</span>
      </footer>

    </div>
  );
}
