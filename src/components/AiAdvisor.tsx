import React from 'react';
import { useMealStore } from '../store/mealStore';
import { Sparkles, BrainCircuit, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

// Tiny, robust client-side parser to convert Gemini markdown responses to beautiful HTML
function parseMarkdown(text: string): React.ReactNode[] {
  if (!text) return [];

  const lines = text.split('\n');

  return lines.map((line, idx) => {
    const trimmed = line.trim();

    // Headers
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={idx} className="text-base font-bold text-slate-800 mt-5 mb-2 font-sans flex items-center gap-1.5 border-b border-slate-100 pb-1">
          {trimmed.slice(4)}
        </h4>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={idx} className="text-lg font-bold text-slate-900 mt-6 mb-3 font-sans border-l-4 border-emerald-500 pl-2">
          {trimmed.slice(3)}
        </h3>
      );
    }
    if (trimmed.startsWith('# ')) {
      return (
        <h2 key={idx} className="text-xl font-extrabold text-slate-950 mt-8 mb-4 font-sans">
          {trimmed.slice(2)}
        </h2>
      );
    }

    // Numbered Lists
    const numericMatch = trimmed.match(/^(\d+)\.\s(.*)/);
    if (numericMatch) {
      const num = numericMatch[1];
      const content = parseBoldElements(numericMatch[2]);
      return (
        <div key={idx} className="flex gap-2 text-xs sm:text-sm text-slate-600 my-2 pl-2">
          <span className="font-bold text-emerald-600 font-mono select-none">{num}.</span>
          <p className="leading-relaxed flex-1">{content}</p>
        </div>
      );
    }

    // Bullet Lists
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const content = parseBoldElements(trimmed.slice(2));
      return (
        <div key={idx} className="flex gap-2 text-xs sm:text-sm text-slate-700 my-1.5 pl-4">
          <span className="text-emerald-500 font-bold select-none">•</span>
          <p className="leading-relaxed flex-1">{content}</p>
        </div>
      );
    }

    // Blank line
    if (!trimmed) {
      return <div key={idx} className="h-2" />;
    }

    // Normal paragraph
    return (
      <p key={idx} className="text-xs sm:text-sm text-slate-600 leading-relaxed my-2 font-sans">
        {parseBoldElements(trimmed)}
      </p>
    );
  });
}

// Support bold highlights (**bold text**) inside lines
function parseBoldElements(line: string): React.ReactNode {
  const parts = line.split('**');
  if (parts.length <= 1) return line;

  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <strong key={index} className="font-bold text-slate-900 bg-emerald-50/50 px-1 rounded">{part}</strong>;
    }
    return part;
  });
}

export default function AiAdvisor() {
  const { isAiLoading, aiRecommendation, aiError, generateAiRecommendation, profile } = useMealStore();

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-6" id="ai-advisor-panel">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-50 text-emerald-700 rounded-lg p-1.5 text-xs font-bold leading-none">
              AI Beta
            </span>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
              <BrainCircuit className="h-5 w-5 text-indigo-600" />
              Gemini Nutrition Consultant
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Optimizes ingredient waste, matches target goals, and minimizes family delivery costs.
          </p>
        </div>

        <button
          onClick={generateAiRecommendation}
          disabled={isAiLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          id="btn-trigger-ai-recommend"
        >
          {isAiLoading ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Evaluating Plan...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Generate Advice
            </>
          )}
        </button>
      </div>

      {/* AI Recommendation Body */}
      <div>
        {isAiLoading ? (
          <div className="py-12 text-center space-y-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <div className="relative inline-flex">
              <span className="flex h-10 w-10 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-10 w-10 bg-indigo-500 items-center justify-center text-white">
                  <BrainCircuit className="h-5 w-5" />
                </span>
              </span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-700">Analyzing custom weekly planner setup...</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Gemini is tallying micro-nutrient goals, finding waste points, and running logistical solvers to cut down subscription fees for you.
              </p>
            </div>
          </div>
        ) : aiError ? (
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 flex gap-3 text-xs sm:text-sm text-rose-800">
            <AlertTriangle className="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Consultation Failure</span>
              <p className="text-rose-600 mt-0.5">{aiError}</p>
              <button
                onClick={generateAiRecommendation}
                className="mt-2 text-xs font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 rounded px-2 py-1 transition-all cursor-pointer"
              >
                Retry Consultation
              </button>
            </div>
          </div>
        ) : aiRecommendation ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-emerald-100 bg-emerald-50/20 p-5 space-y-2 max-h-[500px] overflow-y-auto pr-1"
            id="ai-results-markdown-box"
          >
            {parseMarkdown(aiRecommendation)}

            <div className="pt-4 border-t border-slate-200/50 flex items-center gap-2 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Verified Expert Formulaic Recommendations
            </div>
          </motion.div>
        ) : (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <BrainCircuit className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">Request AI Consultation</h4>
            <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto">
              Our nutritionist agent is ready! Tapping "Generate Advice" will run real-time analysis against your active profile calorie targets.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
