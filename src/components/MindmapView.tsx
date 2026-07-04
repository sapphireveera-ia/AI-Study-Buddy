import React from "react";
import { motion } from "motion/react";
import { GitFork, Layers, Bookmark, CheckCircle } from "lucide-react";
import { MindmapData } from "../types";

interface MindmapViewProps {
  data: MindmapData;
}

export default function MindmapView({ data }: MindmapViewProps) {
  const branches = data.cabang || [];
  const googleColors = [
    {
      bg: "bg-blue-50 border-blue-200 hover:bg-blue-100/50",
      accent: "bg-[#4285F4]",
      text: "text-[#1967D2]",
      badge: "bg-blue-100 text-[#1967D2] border-blue-200",
      pillBg: "bg-white border-blue-100",
    },
    {
      bg: "bg-rose-50 border-rose-200 hover:bg-rose-100/50",
      accent: "bg-[#EA4335]",
      text: "text-[#C5221F]",
      badge: "bg-rose-100 text-[#C5221F] border-rose-200",
      pillBg: "bg-white border-rose-100",
    },
    {
      bg: "bg-amber-50 border-amber-200 hover:bg-amber-100/50",
      accent: "bg-[#FBBC05]",
      text: "text-[#B06000]",
      badge: "bg-amber-100 text-[#B06000] border-amber-200",
      pillBg: "bg-white border-amber-100",
    },
    {
      bg: "bg-emerald-50 border-emerald-200 hover:bg-emerald-100/50",
      accent: "bg-[#34A853]",
      text: "text-[#137333]",
      badge: "bg-emerald-100 text-[#137333] border-emerald-200",
      pillBg: "bg-white border-emerald-100",
    }
  ];

  return (
    <div className="space-y-8" id="mindmap-view-container">
      {/* Intro info */}
      <div className="flex items-center justify-between bg-slate-50 border border-slate-200/60 p-4 rounded-xl">
        <div className="flex items-center gap-2.5">
          <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <GitFork className="w-4 h-4 rotate-180" />
          </span>
          <div>
            <h3 className="font-display font-semibold text-slate-800 text-sm md:text-base">📊 Mindmap Visual Materi</h3>
            <p className="text-xs text-slate-500">Peta konsep terstruktur rapi, bebas tumpang tindih dan mudah dipahami</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200/80 px-2.5 py-1 rounded-full uppercase tracking-wider hidden sm:inline-block">
          Auto Layout Flow
        </span>
      </div>

      {/* Main visual tree diagram wrapper */}
      <div className="flex flex-col items-center py-6 px-2 md:px-4 bg-slate-50/40 rounded-2xl border border-slate-100" id="visual-tree-stage">
        
        {/* Level 1: Topic Utama (Root Node) */}
        <motion.div
          className="relative z-10 text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          id="mindmap-root-node"
        >
          <div className="inline-flex flex-col items-center p-5 bg-indigo-600 text-white rounded-2xl shadow-md border-2 border-indigo-400 max-w-sm">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-200 mb-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> Topik Utama
            </span>
            <h2 className="font-display font-extrabold text-sm md:text-base tracking-wide uppercase leading-tight">
              {data.topik_utama}
            </h2>
          </div>
          
          {/* Vertical flow line below root */}
          {branches.length > 0 && (
            <div className="w-0.5 h-10 bg-indigo-300 mx-auto relative">
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-500" />
            </div>
          )}
        </motion.div>

        {/* Level 2 & 3: Branches and Details with horizontal connector split */}
        {branches.length > 0 && (
          <div className="w-full flex flex-col items-stretch" id="mindmap-branches-stage">
            
            {/* Horizontal line bridge to connect all columns */}
            {branches.length > 1 && (
              <div className="hidden md:block w-[80%] mx-auto h-0.5 bg-slate-200 relative mb-6">
                {/* Visual connection nodes for each split */}
                <div className="absolute top-1/2 left-0 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-300" />
                <div className="absolute top-1/2 left-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-indigo-400" />
                <div className="absolute top-1/2 right-0 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-300" />
              </div>
            )}

            {/* Grid of branches */}
            <div className={`grid grid-cols-1 md:grid-cols-${Math.min(branches.length, 4)} gap-6 items-start w-full`}>
              {branches.map((branch, bIdx) => {
                const colors = googleColors[bIdx % googleColors.length];
                
                return (
                  <motion.div
                    key={bIdx}
                    className="flex flex-col items-center relative"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: bIdx * 0.1 }}
                  >
                    {/* Visual bridge line on mobile / small screens */}
                    <div className="md:hidden w-0.5 h-4 bg-slate-200 mb-2"></div>
                    
                    {/* Branch Header Node Card */}
                    <div className={`w-full ${colors.bg} border rounded-xl p-4 shadow-2xs transition-all duration-200 flex flex-col gap-2 relative group overflow-hidden`}>
                      {/* Left accent color bar */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${colors.accent}`} />
                      
                      <div className="flex items-center justify-between pl-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${colors.text} flex items-center gap-1`}>
                          <Bookmark className="w-3 h-3" /> Sub-Topik {bIdx + 1}
                        </span>
                      </div>
                      
                      <h3 className="font-display font-bold text-slate-800 text-xs md:text-sm pl-1 leading-snug">
                        {branch.judul}
                      </h3>
                    </div>

                    {/* Connection line down to details list */}
                    {branch.detail && branch.detail.length > 0 && (
                      <div className="w-0.5 h-6 bg-slate-200 relative">
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-400" />
                      </div>
                    )}

                    {/* Details Container (Level 3 Nodes) */}
                    {branch.detail && branch.detail.length > 0 && (
                      <div className="w-full space-y-2 mt-1 pl-4 md:pl-0">
                        {branch.detail.map((detail, dIdx) => (
                          <motion.div
                            key={dIdx}
                            className={`flex items-start gap-2 p-2.5 rounded-lg border ${colors.pillBg} shadow-3xs hover:shadow-2xs transition-shadow duration-200`}
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: bIdx * 0.1 + dIdx * 0.05 }}
                          >
                            <span className="mt-0.5 shrink-0">
                              <CheckCircle className="w-3.5 h-3.5 text-slate-400" />
                            </span>
                            <span className="text-[11px] md:text-xs text-slate-600 leading-relaxed font-sans font-medium">
                              {detail}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    )}

                  </motion.div>
                );
              })}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
