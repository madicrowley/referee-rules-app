import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "./lib/supabaseClient";

import Scoreboard from "./components/Scoreboard";
import QuestionCard from "./components/QuestionCard";
import DecisionFeedback from "./components/DecisionFeedback";


export default function App() {
  // 2. State Management
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Timer States
  const [timeLeft, setTimeLeft] = useState(10);
  const [timerActive, setTimerActive] = useState(false);

  // 3. Hooks (The Rules: No early returns before these!)
  // 4. Game Logic
  const currentQuestion = questions[currentIndex];

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setIsCorrect(null);
    setTimeLeft(10);
    setTimerActive(true);
    setCurrentIndex((prev) => (prev + 1) % questions.length);
  };

  // Wrap this function in useCallback
  const handleAnswer = useCallback(
    (choice) => {
      // 1. STOPS the double-count: If we already have a selection, STOP.
      if (selectedAnswer !== null) return;

      // 2. STOP the timer immediately
      setTimerActive(false);

      // 3. Set the selection (even if it's null)
      setSelectedAnswer(choice);

      // 4. Calculate correctness
      const correct = choice !== null && choice === currentQuestion.answer;
      setIsCorrect(correct);

      // 5. Update Stats (ONLY if this is the first time we're answering this question)
      setTotalAttempted((prev) => prev + 1);
      if (correct) {
        setCorrectCount((prev) => prev + 1);
      }
    },
    [selectedAnswer, currentQuestion, setCorrectCount, setTotalAttempted]
  );

  // Fetch Questions from Supabase
  useEffect(() => {
    async function getQuestions() {
      const { data, error } = await supabase.from("questions").select("*");
      if (error) {
        console.error("Error:", error);
      } else {
        // SHUFFLE LOGIC: Sort the data randomly before saving to state
        const shuffled = [...data].sort(() => Math.random() - 0.5);
        setQuestions(shuffled);
      }
      setLoading(false);
    }
    getQuestions();
  }, []);

  // Shot Clock Countdown Logic
  useEffect(() => {
    let timer;
    if (timerActive && timeLeft > 0 && selectedAnswer === null) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    // ONLY trigger handleAnswer if time is 0 AND we haven't picked an answer yet
    else if (timeLeft === 0 && selectedAnswer === null && timerActive) {
      handleAnswer(null);
    }

    return () => clearInterval(timer);
  }, [timerActive, timeLeft, selectedAnswer, handleAnswer]);

  // Reset Timer when Question Changes
  useEffect(() => {
    if (!loading && questions.length > 0) {
      setTimeLeft(10);
      setTimerActive(true);
    }
  }, [currentIndex, loading, questions.length]);

  // 5. Early Returns (Safety Checks)
  if (loading)
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center text-[#d4af37] font-bold">
        WHISTLE BLOWING... LOADING RULES...
      </div>
    );
  if (!currentQuestion)
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center text-white font-bold">
        NO QUESTIONS FOUND IN DATABASE.
      </div>
    );

  // 6. The "FIBA Elite" Render
  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col items-center justify-start p-6 font-sans">
      <div className="w-full max-w-md flex flex-col gap-6">
          return (
          <div className="min-h-screen bg-[#121212] text-white flex flex-col items-center justify-start p-6 font-sans">
            <div className="w-full max-w-md flex flex-col gap-6">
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
