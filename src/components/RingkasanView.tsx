import { motion } from "motion/react";
import { BookOpen, HelpCircle } from "lucide-react";
import { RingkasanData } from "../types";

interface RingkasanViewProps {
  data: RingkasanData;
}

export default function RingkasanView({ data }: RingkasanViewProps) {
  const points = data?.poin_utama || [];
  const analogi = data?.analogi || "";

  return (
    <div className="space-y-6" id="ringkasan-view-container">
      {/* Poin Utama Card */}
      <motion.div
        className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        id="card-ringkasan-poin"
      >
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </span>
          <h3 className="font-display font-semibold text-slate-800 text-lg">💡 Poin Utama Materi</h3>
        </div>

        {points.length === 0 ? (
          <p className="text-slate-500 italic text-sm text-center py-4">Tidak ada poin ringkasan tersedia.</p>
        ) : (
          <div className="space-y-4">
            {points.map((point, idx) => (
              <motion.div
                key={idx}
                className="flex items-start gap-4 p-3 hover:bg-indigo-50/30 rounded-xl transition-colors duration-200"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.15 }}
              >
                <div className="text-2xl mt-0.5 select-none" aria-hidden="true">
                  {/* Extract emoji from prompt or provide index bullet */}
                  {/* The prompt says: "dalam bentuk bullet point dengan emoji" */}
                  {/* Our JSON Schema forces the points to already include emojis, so we can render them directly. */}
                </div>
                <div className="flex-1">
                  <p className="text-slate-700 text-sm md:text-base leading-relaxed font-sans">
                    {point}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Analogi Card */}
      {analogi && (
        <motion.div
          className="bg-linear-to-r from-amber-50 to-orange-50 border border-amber-100 rounded-2xl p-6 shadow-xs"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          id="card-ringkasan-analogi"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
              <HelpCircle className="w-5 h-5" />
            </span>
            <h3 className="font-display font-semibold text-amber-900 text-lg">✨ Analogi Sederhana</h3>
          </div>
          <p className="text-amber-800 text-sm md:text-base leading-relaxed font-sans">
            {analogi}
          </p>
        </motion.div>
      )}
    </div>
  );
}
