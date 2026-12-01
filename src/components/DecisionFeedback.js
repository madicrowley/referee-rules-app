import React from "react";

export default function DecisionFeedback({
  selectedAnswer,
  isCorrect,
  reference,
  onNext,
}) {
  const isViolation = selectedAnswer === null;

  return (
    <div
      className={`p-6 rounded-xl border transition-opacity duration-500 ${
        isCorrect
          ? "bg-[#1e1e1e] border-green-500/50"
          : "bg-[#1e1e1e] border-red-500/50"
      }`}
    >
      <p
        className={`text-sm font-black tracking-widest uppercase mb-1 ${
          isViolation
            ? "text-orange-500"
            : isCorrect
            ? "text-green-400"
            : "text-red-400"
        }`}
      >
        {isViolation
          ? "⏲️ SHOT CLOCK VIOLATION"
          : isCorrect
          ? "Correct Decision"
          : "Incorrect Decision"}
      </p>
      <p className="text-gray-400 text-sm leading-relaxed italic">
        <span className="text-gray-200 font-bold not-italic">
          Rule Reference:
        </span>{" "}
        {reference}
      </p>
      <button
        onClick={onNext}
        className="mt-6 w-full bg-white text-black py-4 rounded-lg font-black text-xs uppercase tracking-[0.3em] hover:bg-[#d4af37] transition-colors"
      >
        Next Play →
      </button>
    </div>
  );
}
