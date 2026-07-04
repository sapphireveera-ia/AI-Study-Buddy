import { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, XCircle, RotateCcw, Award } from "lucide-react";
import { KuisQuestion } from "../types";

interface KuisViewProps {
  data: KuisQuestion[];
}

export default function KuisView({ data }: KuisViewProps) {
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const questions = data || [];

  const handleSelectOption = (questionIdx: number, optionIdx: number) => {
    // If already answered, do not allow changes
    if (userAnswers[questionIdx] !== undefined) return;

    setUserAnswers((prev) => ({
      ...prev,
      [questionIdx]: optionIdx,
    }));
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
  };

  const totalQuestions = questions.length;
  const answeredCount = Object.keys(userAnswers).length;
  
  // Calculate score
  let score = 0;
  questions.forEach((q, idx) => {
    if (userAnswers[idx] === q.jawaban_benar) {
      score += 1;
    }
  });

  if (totalQuestions === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center" id="quiz-empty">
        <p className="text-slate-500 italic">Tidak ada kuis tersedia.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto" id="kuis-view-container">
      {/* Quiz Header or Score Summary */}
      {answeredCount === totalQuestions && (
        <motion.div
          className="bg-gradient-to-br from-indigo-50 to-emerald-50 rounded-2xl p-6 border border-indigo-100 text-center shadow-xs"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.5 }}
          id="quiz-score-card"
        >
          <div className="flex justify-center mb-3">
            <span className="p-3 bg-indigo-100 text-indigo-600 rounded-full">
              <Award className="w-8 h-8" />
            </span>
          </div>
          <h3 className="font-display font-bold text-slate-800 text-xl md:text-2xl">Kuis Selesai!</h3>
          <p className="text-slate-600 text-sm mt-1">Latihan yang bagus untuk menguji pemahamanmu.</p>
          
          <div className="my-5 inline-block bg-white border border-indigo-100 rounded-2xl px-6 py-4 shadow-2xs">
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Skor Kamu</span>
            <span className="text-3xl md:text-4xl font-display font-extrabold text-indigo-600">
              {score} <span className="text-slate-300 font-normal">/</span> {totalQuestions}
            </span>
          </div>

          <div>
            <button
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              id="btn-quiz-retry"
            >
              <RotateCcw className="w-4 h-4" /> Coba Lagi
            </button>
          </div>
        </motion.div>
      )}

      {/* Questions list */}
      <div className="space-y-6" id="quiz-questions-list">
        {questions.map((question, qIdx) => {
          const selectedOption = userAnswers[qIdx];
          const isAnswered = selectedOption !== undefined;
          const isCorrect = isAnswered && selectedOption === question.jawaban_benar;

          return (
            <motion.div
              key={qIdx}
              className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-4"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: qIdx * 0.15 }}
              id={`quiz-question-card-${qIdx}`}
            >
              {/* Question Label */}
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-6 h-6 bg-slate-100 text-slate-600 text-xs font-mono font-bold rounded-full mt-0.5">
                  {qIdx + 1}
                </span>
                <h4 className="font-display font-semibold text-slate-800 text-sm md:text-base leading-relaxed">
                  {question.pertanyaan}
                </h4>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-3 pl-9">
                {question.opsi.map((option, oIdx) => {
                  const isThisSelected = selectedOption === oIdx;
                  const isThisCorrect = question.jawaban_benar === oIdx;

                  let buttonStyles = "border-slate-200 bg-white hover:bg-slate-50 text-slate-700";
                  let iconElement = null;

                  if (isAnswered) {
                    if (isThisCorrect) {
                      // Correct option style
                      buttonStyles = "border-emerald-500 bg-emerald-50 text-emerald-800 font-medium";
                      iconElement = <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
                    } else if (isThisSelected) {
                      // Wrong selected option style
                      buttonStyles = "border-rose-500 bg-rose-50 text-rose-800 font-medium";
                      iconElement = <XCircle className="w-4 h-4 text-rose-600" />;
                    } else {
                      // Normal non-selected option style when quiz is answered
                      buttonStyles = "border-slate-100 bg-slate-50 text-slate-400 opacity-60 cursor-not-allowed";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(qIdx, oIdx)}
                      className={`flex items-center justify-between w-full p-3.5 rounded-xl border text-left text-xs md:text-sm transition-all duration-250 cursor-pointer ${buttonStyles}`}
                      id={`quiz-question-${qIdx}-option-${oIdx}`}
                    >
                      <span className="flex-1 pr-3">{option}</span>
                      {iconElement}
                    </button>
                  );
                })}
              </div>

              {/* Instant feedback explanation */}
              {isAnswered && (
                <motion.div
                  className={`mt-4 ml-9 p-4 rounded-xl border ${
                    isCorrect
                      ? "bg-emerald-50/50 border-emerald-100 text-emerald-900"
                      : "bg-amber-50/50 border-amber-100 text-amber-950"
                  }`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  id={`quiz-question-${qIdx}-feedback`}
                >
                  <p className="text-xs font-bold uppercase tracking-wider mb-1">
                    {isCorrect ? "🎉 Jawabanmu Benar!" : "💡 Penjelasan"}
                  </p>
                  <p className="text-xs md:text-sm font-sans leading-relaxed">
                    {question.penjelasan}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
