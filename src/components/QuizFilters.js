import React from "react";

export default function QuizFilters({
  sports = [],
  selectedSport,
  onSportChange,
}) {
  const handleSportChange = (event) => {
    onSportChange(event.target.value);
  };

  return (
    <div className="w-full">
      <label
        htmlFor="sport-select"
        className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-500"
      >
        Select sport
      </label>

      <select
        id="sport-select"
        aria-label="Select sport"
        value={selectedSport}
        onChange={handleSportChange}
        className="w-full rounded-lg border border-[#333] bg-[#1e1e1e] px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-200 focus:border-[#d4af37] focus:outline-none"
      >
        {sports.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
