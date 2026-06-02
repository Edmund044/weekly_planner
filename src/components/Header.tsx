import React from 'react';
import { Calendar, RefreshCw } from 'lucide-react';
import { useMealStore } from '../store/mealStore';
import { motion } from 'motion/react';

export default function Header() {
  const randomizeWeek = useMealStore((state) => state.randomizeWeek);

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm shrink-0" id="main-header">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-sm shrink-0">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800 uppercase font-sans leading-tight" id="app-title-text">
                Weekly Customer Meal Planner
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans font-semibold mt-0.5" id="app-subtitle-text">
                Customized Nutrition & Logistics Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={randomizeWeek}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-slate-200 shadow-sm transition-all cursor-pointer"
              id="btn-randomize-week"
            >
              <span>🎲</span> Randomize Week
            </motion.button>
          </div>
        </div>
      </div>
    </header>
  );
}
