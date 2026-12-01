import React from "react";

export default function Scoreboard({ correctCount, totalAttempted }) {
  const accuracy =
    totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;

  return (
    <div className="bg-[#1e1e1e] p-5 rounded-xl border border-[#333] shadow-2xl">
      <div className="flex justify-between items-center mb-3">
        <span className="text-[#d4af37] font-black uppercase tracking-widest text-xs">
          Session Stats
        </span>
        <span className="text-gray-400 text-sm font-medium">
          {correctCount} / {totalAttempted} ({accuracy}%)
        </span>
      </div>
      <div className="w-full bg-[#333] h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-[#d4af37] h-full transition-all duration-700 ease-out shadow-[0_0_8px_#d4af37]"
          style={{ width: `${accuracy}%` }}
        />
      </div>
    </div>
  );
}
