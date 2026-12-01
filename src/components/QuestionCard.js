import React from "react";

export default function QuestionCard({
  question,
  timeLeft,
  selectedAnswer,
  onAnswer,
}) {
  const isLocked = selectedAnswer !== null || timeLeft === 0;

  const getButtonStyle = (choice) => {
    if (selectedAnswer === choice) {
      return "bg-[#d4af37] border-[#d4af37] text-black scale-95";
    }
    if (timeLeft === 0 && selectedAnswer === null) {
      return "bg-transparent border-[#222] text-gray-700 opacity-30 cursor-not-allowed";
    }
    return "bg-transparent border-[#444] text-gray-300 hover:border-[#d4af37] hover:text-white";
  };

  return (
    <div className="bg-[#1e1e1e] rounded-2xl border border-[#333] p-8 shadow-2xl flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <span className="px-3 py-1 rounded border border-[#d4af37] text-[10px] font-bold tracking-[0.2em] uppercase text-[#d4af37]">
          {question.category || "General Rule"}
        </span>
        <div
          className={`text-3xl font-mono font-black px-3 py-1 rounded border-2 transition-all duration-300 ${
            timeLeft <= 3
              ? "text-red-600 border-red-600 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.5)]"
              : "text-[#d4af37] border-[#333]"
          }`}
        >
          {String(timeLeft).padStart(2, "0")}
        </div>
      </div>

      <h2 className="text-2xl font-light text-gray-100 leading-snug">
        {question.question}
      </h2>

      <div className="grid grid-cols-2 gap-4 mt-4">
        {[true, false].map((choice) => (
          <button
            key={String(choice)}
            onClick={() => onAnswer(choice)}
            disabled={isLocked}
            className={`py-4 px-6 rounded-lg font-bold tracking-widest transition-all duration-300 border-2 ${getButtonStyle(
              choice
            )}`}
          >
            {choice ? "TRUE" : "FALSE"}
          </button>
        ))}
      </div>
    </div>
  );
}
