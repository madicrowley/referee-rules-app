import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./lib/SupabaseClient";

import DecisionFeedback from "./components/DecisionFeedback";
import QuestionCard from "./components/QuestionCard";
import QuizFilters from "./components/QuizFilters";
import Scoreboard from "./components/Scoreboard";

const SHOT_CLOCK_SECONDS = 10;
const DEFAULT_SPORT = "basketball";

const SPORTS = [
  { id: "basketball", label: "Basketball" },
  { id: "afl", label: "Australian Football" },
  { id: "ice_hockey", label: "Ice Hockey" },
];

function shuffleArray(items) {
  const shuffledItems = [...items];

  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledItems[index], shuffledItems[randomIndex]] = [
      shuffledItems[randomIndex],
      shuffledItems[index],
    ];
  }

  return shuffledItems;
}

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [selectedSport, setSelectedSport] = useState(DEFAULT_SPORT);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [hasTimedOut, setHasTimedOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SHOT_CLOCK_SECONDS);

  const currentQuestion = questions[currentIndex];
  const isComplete = selectedAnswer !== null || hasTimedOut;
  const isCorrect =
    selectedAnswer !== null && selectedAnswer === currentQuestion?.answer;
  const isTimerRunning =
    !loading && Boolean(currentQuestion) && !isComplete && timeLeft > 0;

  const resetQuiz = useCallback(() => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setHasTimedOut(false);
    setTimeLeft(SHOT_CLOCK_SECONDS);
    setTotalAttempted(0);
    setCorrectCount(0);
  }, []);

  const loadQuestions = useCallback(async (sport) => {
  setLoading(true);
  setErrorMessage("");

  try {
    const { data, error, status, statusText } = await supabase
      .from("questions")
      .select("*")
      .eq("sport", sport);

    if (error) {
      console.error("Supabase query failed:", {
        sport,
        status,
        statusText,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });

      setQuestions([]);
      setErrorMessage(
        `QUESTIONS COULD NOT BE LOADED: PLEASE TRY AGAIN.`
      );
      return;
    }

    console.log("Supabase query succeeded:", {
      sport,
      status,
      questionCount: data?.length ?? 0,
      questions: data,
    });

    setQuestions(shuffleArray(data ?? []));
  } catch (error) {
    console.error("Unexpected question-loading error:", error);

    setQuestions([]);
    setErrorMessage(
      `QUESTIONS COULD NOT BE LOADED: ${
        error instanceof Error ? error.message : "Unexpected error"
      }`
    );
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    resetQuiz();
    loadQuestions(selectedSport);
  }, [selectedSport, loadQuestions, resetQuiz]);

  useEffect(() => {
    if (!isTimerRunning) return undefined;

    const timer = window.setInterval(() => {
      setTimeLeft((previousTime) => Math.max(0, previousTime - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isTimerRunning]);

  useEffect(() => {
    if (timeLeft !== 0 || isComplete || loading || !currentQuestion) return;

    setHasTimedOut(true);
    setTotalAttempted((previousTotal) => previousTotal + 1);
  }, [timeLeft, isComplete, loading, currentQuestion]);

  const handleAnswer = (choice) => {
    if (isComplete || !currentQuestion) return;

    setSelectedAnswer(choice);
    setTotalAttempted((previousTotal) => previousTotal + 1);

    if (choice === currentQuestion.answer) {
      setCorrectCount((previousCount) => previousCount + 1);
    }
  };

  const handleSportChange = (sport) => {
    setSelectedSport(sport);
  };

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setHasTimedOut(false);
    setTimeLeft(SHOT_CLOCK_SECONDS);
    setCurrentIndex((previousIndex) =>
      (previousIndex + 1) % questions.length
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center text-[#d4af37] font-bold">
        WHISTLE BLOWING... LOADING RULES...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col items-center justify-start p-6 font-sans">
      <div className="w-full max-w-md flex flex-col gap-6">
        <QuizFilters
          sports={SPORTS}
          selectedSport={selectedSport}
          onSportChange={handleSportChange}
        />

        {errorMessage ? (
          <div className="text-center font-bold text-red-400">
            {errorMessage}
          </div>
        ) : !currentQuestion ? (
          <div className="text-center font-bold">
            NO QUESTIONS FOUND FOR THIS SPORT.
          </div>
        ) : (
          <>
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

            {isComplete && (
              <DecisionFeedback
                selectedAnswer={selectedAnswer}
                isCorrect={isCorrect}
                reference={currentQuestion.reference}
                onNext={nextQuestion}
              />
            )}
          </>
        )}

        <div className="mt-8 text-center">
          <p className="text-gray-600 text-[10px] uppercase tracking-widest mb-3 font-bold">
            Found a tricky play?
          </p>
          <a
            href="mailto:madicrowleylong@gmail.com?subject=Rules Quiz Suggestion&body=Sport: %0D%0AQuestion: %0D%0A%0D%0AAnswer: %0D%0AReference:"
            className="inline-block border border-[#333] text-gray-500 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:border-[#d4af37] hover:text-[#d4af37] transition-all"
          >
            Submit a Question
          </a>
        </div>
      </div>
    </div>
  );
}
