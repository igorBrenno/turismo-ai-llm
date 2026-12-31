import type { TouristSpotDashboard } from '../models/Spot';

// Mesmo valor de MIN_REVIEWS_FOR_SCORE em backend/adapters/ai/open_ai.py
export const MIN_REVIEWS_FOR_SCORE = 5;

// Índice de perigo confiável do spot, ou null quando há poucas reviews para calcular.
// Spots analisados antes do mínimo existir não têm total_reviews e mantêm o valor salvo até a próxima varredura.
export function getDangerScore(spot: TouristSpotDashboard): number | null {
  if (spot.danger_score == null) return null;
  if (spot.total_reviews != null && spot.total_reviews < MIN_REVIEWS_FOR_SCORE) return null;
  return spot.danger_score;
}

// O índice vai de 0 a 100 (100 = todas as reviews relatam o perigo mais grave); ver calcular_indice_perigo no backend.
// A partir deste valor o ponto é "Alto Risco" (≈ 1 relato de crime grave a cada 10 reviews).
export const ALTO_RISCO_MIN = 10;

// Uma casa decimal, no formato brasileiro (ex.: 6,8)
export const formatDangerScore = (score: number): string =>
  score.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export const INSUFFICIENT_DATA_LABEL = 'Dados insuficientes';
export const INSUFFICIENT_DATA_HINT = `Menos de ${MIN_REVIEWS_FOR_SCORE} reviews coletadas para calcular o índice.`;
