const RACE_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

export function pointsForPosition(index) {
  return RACE_POINTS[index] || 0;
}