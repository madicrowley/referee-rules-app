import { supabase } from "./SupabaseClient";

const LEADERBOARD_LIMIT = 50;

export async function getLeaderboard(sport) {
  const { data, error } = await supabase
    .from("leaderboard_entries")
    .select(
      "id, player_name, sport, correct_answers, total_questions, correct_percentage, created_at"
    )
    .eq("sport", sport)
    .order("correct_answers", { ascending: false })
    .order("correct_percentage", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(LEADERBOARD_LIMIT);

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function submitLeaderboardEntry({
  playerName,
  sport,
  correctAnswers,
  totalQuestions,
}) {
  const correctPercentage =
    totalQuestions > 0
      ? Number(((correctAnswers / totalQuestions) * 100).toFixed(2))
      : 0;

  const entry = {
    player_name: playerName.trim(),
    sport,
    correct_answers: correctAnswers,
    total_questions: totalQuestions,
    correct_percentage: correctPercentage,
  };

  const { data, error } = await supabase
    .from("leaderboard_entries")
    .insert(entry)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
