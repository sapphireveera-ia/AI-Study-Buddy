import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, RotateCw, Eye } from "lucide-react";
import { FlashcardData } from "../types";

interface FlashcardViewProps {
  data: FlashcardData[];
}

export default function FlashcardView({ data }: FlashcardViewProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const cards = data || [];
  const totalCards = cards.length;

  const handleNext = () => {
    if (currentIndex < totalCards - 1) {
      setIsFlipped(false);
      // Brief delay before shifting index so the flip is reset smoothly
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 100);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev - 1);
      }, 100);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  if (totalCards === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center" id="flashcard-empty">
        <p className="text-slate-500 italic">Tidak ada flashcard tersedia.</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto space-y-6" id="flashcard-view-container">
      {/* Indicator */}
      <div className="flex items-center justify-between w-full px-2">
        <span className="text-sm font-medium text-slate-500" id="flashcard-index-indicator">
          Kartu <span className="font-mono text-indigo-600 font-bold">{currentIndex + 1}</span> dari {totalCards}
        </span>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Eye className="w-3.5 h-3.5" /> Klik kartu untuk melihat jawaban
        </span>
      </div>

      {/* 3D Flipping Card Stage */}
      <div 
        className="w-full h-80 cursor-pointer"
        onClick={handleFlip}
        style={{ perspective: "1000px" }}
        id={`flashcard-card-${currentIndex}`}
      >
        <div
          className="relative w-full h-full duration-500 transition-transform"
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* SISI DEPAN (Front Side) */}
          <div
            className="absolute inset-0 w-full h-full bg-white rounded-2xl border-2 border-indigo-100 shadow-sm flex flex-col justify-between p-8"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Pertanyaan / Istilah
              </span>
              <RotateCw className="w-4 h-4 text-slate-400" />
            </div>

            <div className="flex-1 flex items-center justify-center py-4">
              <h4 className="font-display font-bold text-slate-800 text-lg md:text-xl text-center leading-relaxed">
                {currentCard?.depan}
              </h4>
            </div>

            <div className="text-center text-xs text-slate-400 border-t border-slate-50 pt-3">
              Ketuk untuk membalik
            </div>
          </div>

          {/* SISI BELAKANG (Back Side) */}
          <div
            className="absolute inset-0 w-full h-full bg-indigo-50/50 rounded-2xl border-2 border-indigo-300 shadow-sm flex flex-col justify-between p-8"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Penjelasan / Jawaban
              </span>
              <RotateCw className="w-4 h-4 text-slate-400" />
            </div>

            <div className="flex-1 flex items-center justify-center py-4 overflow-y-auto">
              <p className="font-sans text-slate-700 text-sm md:text-base text-center leading-relaxed font-medium">
                {currentCard?.belakang}
              </p>
            </div>

            <div className="text-center text-xs text-indigo-400 border-t border-slate-100 pt-3">
              Ketuk untuk kembali ke pertanyaan
            </div>
          </div>
        </div>
      </div>

      {/* Navigasi Controls */}
      <div className="flex items-center gap-4 w-full justify-between" id="flashcard-controls">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border font-medium text-sm transition-all shadow-2xs ${
            currentIndex === 0
              ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed"
              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 active:bg-slate-100"
          }`}
          id="btn-flashcard-prev"
        >
          <ChevronLeft className="w-4 h-4" /> Sebelumnya
        </button>

        <button
          onClick={handleNext}
          disabled={currentIndex === totalCards - 1}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border font-medium text-sm transition-all shadow-2xs ${
            currentIndex === totalCards - 1
              ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed"
              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 active:bg-slate-100"
          }`}
          id="btn-flashcard-next"
        >
          Selanjutnya <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
