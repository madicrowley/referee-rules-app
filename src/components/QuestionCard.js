import React from "react";

const ANSWER_OPTIONS = [
  { value: true, label: "TRUE" },
  { value: false, label: "FALSE" },
];

export default function QuestionCard({
  question,
  timeLeft,
  selectedAnswer,
  onAnswer,
}) {
  const hasAnswered = selectedAnswer !== null;
  const hasTimedOut = timeLeft === 0;
  const isLocked = hasAnswered || hasTimedOut;

  const getButtonStyle = (choice) => {
    if (selectedAnswer === choice) {
      return "bg-[#d4af37] border-[#d4af37] text-black scale-95";
    }

    if (isLocked) {
      return "bg-transparent border-[#222] text-gray-700 opacity-30 cursor-not-allowed";
    }

    return "bg-transparent border-[#444] text-gray-300 hover:border-[#d4af37] hover:text-white";
  };

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[#333] bg-[#1e1e1e] p-8 shadow-2xl">
      <div className="flex items-center justify-between">
        <span className="rounded border border-[#d4af37] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#d4af37]">
          {question.category || "General Rule"}
        </span>

        <div
          aria-label={`${timeLeft} seconds remaining`}
          className={`rounded border-2 px-3 py-1 font-mono text-3xl font-black transition-all duration-300 ${
            timeLeft <= 3
              ? "animate-pulse border-red-600 text-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]"
              : "border-[#333] text-[#d4af37]"
          }`}
        >
          {String(timeLeft).padStart(2, "0")}
        </div>
      </div>

      <h2 className="text-2xl font-light leading-snug text-gray-100">
        {question.question}
      </h2>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {ANSWER_OPTIONS.map(({ value, label }) => (
          <button
            key={label}
            type="button"
            disabled={isLocked}
            aria-pressed={selectedAnswer === value}
            onClick={() => onAnswer(value)}
            className={`rounded-lg border-2 px-6 py-4 font-bold tracking-widest transition-all duration-300 disabled:pointer-events-none ${getButtonStyle(
              value
            )}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
