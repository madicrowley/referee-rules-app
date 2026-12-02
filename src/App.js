import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./lib/SupabaseClient";

import DecisionFeedback from "./components/DecisionFeedback";
import QuestionCard from "./components/QuestionCard";
import QuizFilters from "./components/QuizFilters";
import Scoreboard from "./components/Scoreboard";

const SHOT_CLOCK_SECONDS = 10;
const DEFAULT_SPORT = "basketball";

const SPORTS = [
  { id: "basketball", label: "Basketball (FIBA)" },
  { id: "afl", label: "Australian Football (AFL)" },
  { id: "ice_hockey", label: "Ice Hockey (IIHF)" },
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

function normalizeSport(value) {
  return String(value ?? "basketball")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function filterQuestionsBySport(questions, sport) {
  const normalizedSport = normalizeSport(sport);
  return questions.filter(
    (question) => normalizeSport(question.sport) === normalizedSport
  );
}

export default function App() {
  const [allQuestions, setAllQuestions] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedSport, setSelectedSport] = useState(DEFAULT_SPORT);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SHOT_CLOCK_SECONDS);


  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedAnswer !== null;
  const isCorrect = isAnswered && selectedAnswer === currentQuestion?.answer;
  const isTimerRunning =
    !loading && questions.length > 0 && !isAnswered && timeLeft > 0;

  const resetQuestion = useCallback(() => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setTimeLeft(SHOT_CLOCK_SECONDS);
  }, []);

  const resetScore = useCallback(() => {
    setTotalAttempted(0);
    setCorrectCount(0);
  }, []);

  const handleSportChange = (sport) => {
    const sportQuestions = filterQuestionsBySport(allQuestions, sport);
    setSelectedSport(sport);
    setQuestions(shuffleArray(sportQuestions));
    resetQuestion();
    resetScore();
  };

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setTimeLeft(SHOT_CLOCK_SECONDS);
    setCurrentIndex((previousIndex) =>
      (previousIndex + 1) % questions.length
    );
  };

  const handleAnswer = useCallback(
    (choice) => {
      if (selectedAnswer !== null || !currentQuestion) return;

      setSelectedAnswer(choice);
      setTotalAttempted((previousTotal) => previousTotal + 1);

      if (choice !== null && choice === currentQuestion.answer) {
        setCorrectCount((previousCount) => previousCount + 1);
      }
    },
    [currentQuestion, selectedAnswer]
  );

  useEffect(() => {
    async function getQuestions() {
      const { data, error } = await supabase.from("questions").select("*");

      if (error) {
        console.error("Unable to load questions:", error);
        setLoading(false);
        return;
      }

      const loadedQuestions = data ?? [];
      setAllQuestions(loadedQuestions);
      setQuestions(
        shuffleArray(
          filterQuestionsBySport(loadedQuestions, DEFAULT_SPORT)
        )
      );
      setLoading(false);
    }

    getQuestions();
  }, []);

  useEffect(() => {
    if (!isTimerRunning) return undefined;

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => Math.max(0, previousTime - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerRunning]);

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

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col items-center justify-start p-6 font-sans">
      <div className="w-full max-w-md flex flex-col gap-6">
        <QuizFilters
          sports={SPORTS}
          selectedSport={selectedSport}
          onSportChange={handleSportChange}
        />

        {!currentQuestion ? (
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

            {(selectedAnswer !== null || timeLeft === 0) && (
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
