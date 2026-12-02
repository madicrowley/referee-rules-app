import React from "react";

export default function QuizFilters({
  sports,
  selectedSport,
  onSportChange,
  topics,
  selectedTopic,
  onTopicChange,
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <select
        aria-label="Select Sport"
        value={selectedSport}
        onChange={(e) => onSportChange(e.target.value)}
        className="bg-[#1e1e1e] border border-[#333] text-gray-200 text-xs font-bold uppercase tracking-wider rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#d4af37]"
      >
        {sports.map((sport) => (
          <option key={sport.id} value={sport.id}>
            {sport.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Select Rule Topic"
        value={selectedTopic}
        onChange={(e) => onTopicChange(e.target.value)}
        className="bg-[#1e1e1e] border border-[#333] text-gray-200 text-xs font-bold uppercase tracking-wider rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#d4af37]"
      >
        {topics.map((topic) => (
          <option key={topic} value={topic}>
            {topic === "ALL" ? "All Topics" : topic}
          </option>
        ))}
      </select>
    </div>
  );
}
