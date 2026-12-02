import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "./lib/SupabaseClient";

import QuizFilters from "./components/QuizFilters";
import Scoreboard from "./components/Scoreboard";
import QuestionCard from "./components/QuestionCard";
import DecisionFeedback from "./components/DecisionFeedback";

const SHOT_CLOCK_SECONDS = 10;
const SPORTS = [
  { id: "basketball", label: "Basketball (FIBA)" },
  { id: "afl", label: "Australian Football (AFL)" },
  { id: "ice_hockey", label: "Ice Hockey (IIHF)" },
];

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SHOT_CLOCK_SECONDS);

  // Derived values (computed instead of stored in state)
  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedAnswer !== null;
  const isCorrect = isAnswered && selectedAnswer === currentQuestion?.answer;
  const isTimerRunning =
    !loading && questions.length > 0 && !isAnswered && timeLeft > 0;

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setTimeLeft(SHOT_CLOCK_SECONDS);
    setCurrentIndex((prev) => (prev + 1) % questions.length);
  };

  const handleAnswer = useCallback(
    (choice) => {
      if (selectedAnswer !== null || !currentQuestion) return;

      setSelectedAnswer(choice);
      setTotalAttempted((prev) => prev + 1);
      if (choice !== null && choice === currentQuestion.answer) {
        setCorrectCount((prev) => prev + 1);
      }
    },
    [selectedAnswer, currentQuestion]
  );

  // Fetch Questions from Supabase
  useEffect(() => {
    async function getQuestions() {
      const { data, error } = await supabase.from("questions").select("*");
      if (error) {
        console.error("Error:", error);
      } else {
        setQuestions(shuffleArray(data));
      }
      setLoading(false);
    }
    getQuestions();
  }, []);

  // Tick down once per second without recreating the interval on every tick
  useEffect(() => {
    if (!isTimerRunning) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerRunning]);

  // Trigger violation when clock reaches 0
  useEffect(() => {
    if (timeLeft === 0 && !isAnswered && !loading && questions.length > 0) {
      handleAnswer(null);
    }
  }, [timeLeft, isAnswered, loading, questions.length, handleAnswer]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center text-[#d4af37] font-bold">
        WHISTLE BLOWING... LOADING RULES...
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center text-white font-bold">
        NO QUESTIONS FOUND IN DATABASE.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col items-center justify-start p-6 font-sans">
      <div className="w-full max-w-md flex flex-col gap-6">

        <QuizFilters
          sports={SPORTS}
          selectedSport={selectedSport}
          onSportChange={setSelectedSport}
          topics={availableTopics}
          selectedTopic={selectedTopic}
          onTopicChange={handleTopicChange}
        />
    
        <Scoreboard
          correctCount={correctCount}
          totalAttempted={totalAttempted}
        />

        <QuestionCard
          question={currentQuestion}
          timeLeft={timeLeft}
          selectedAnswer={selectedAnswer}
          onAnswer={handleAnswer}
        />

        {(selectedAnswer !== null || timeLeft === 0) && (
          <DecisionFeedback
            selectedAnswer={selectedAnswer}
            isCorrect={isCorrect}
            reference={currentQuestion.reference}
            onNext={nextQuestion}
          />
        )}

        {/* Suggestion Link */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 text-[10px] uppercase tracking-widest mb-3 font-bold">
            Found a tricky play?
          </p>
          <a
            href="mailto:madicrowleylong@gmail.com?subject=FIBA Quiz Suggestion&body=Question: %0D%0A%0D%0AAnswer: %0D%0AReference:"
            className="inline-block border border-[#333] text-gray-500 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:border-[#d4af37] hover:text-[#d4af37] transition-all"
          >
            Submit a Question
          </a>
        </div>
      </div>
    </div>
  );
}
