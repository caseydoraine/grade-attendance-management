
/**
 * DepEd Transmutation Table
 * Maps the Initial Grade (Percentage) to the Transmuted Grade.
 * Based on standard DepEd Order No. 8, s. 2015.
 */
const TRANSMUTATION_TABLE: { [key: number]: number } = {
  100: 100, 98.40: 99, 96.80: 98, 95.20: 97, 93.60: 96, 92.00: 95,
  90.40: 94, 88.80: 93, 87.20: 92, 85.60: 91, 84.00: 90, 82.40: 89,
  80.80: 88, 79.20: 87, 77.60: 86, 76.00: 85, 74.40: 84, 72.80: 83,
  71.20: 82, 69.60: 81, 68.00: 80, 66.40: 79, 64.80: 78, 63.20: 77,
  61.60: 76, 60.00: 75, 56.00: 74, 52.00: 73, 48.00: 72, 44.00: 71,
  40.00: 70, 36.00: 69, 32.00: 68, 28.00: 67, 24.00: 66, 20.00: 65,
  16.00: 64, 12.00: 63, 8.00: 62, 4.00: 61, 0: 60
};

/**
 * Transmutes the raw initial percentage into the final quarterly grade.
 */
export const transmute = (initialGrade: number): number => {
  // Ensure we are working with numbers
  const score = Number(initialGrade);
  if (isNaN(score)) return 60;

  // Get keys sorted descending to find the first lower-or-equal bound
  const keys = Object.keys(TRANSMUTATION_TABLE)
    .map(Number)
    .sort((a, b) => b - a);

  for (const key of keys) {
    if (score >= key) return TRANSMUTATION_TABLE[key];
  }
  
  return 60;
};

/**
 * Returns the descriptive word for a given final grade.
 */
export const getDescriptor = (grade: number): string => {
  if (grade >= 90) return 'Outstanding';
  if (grade >= 85) return 'Very Satisfactory';
  if (grade >= 80) return 'Satisfactory';
  if (grade >= 75) return 'Fairly Satisfactory';
  return 'Did Not Meet Expectations';
};


export const getStatus = (grade: number): 'PASSED' | 'FAILED' => {
  return grade >= 75 ? 'PASSED' : 'FAILED';
};

export const calculateInitialGrade = (
  scores: { written: number; performance: number; quarterly: number },
  weights: { written: number; performance: number; quarterly: number }
): number => {
  const wwWeighted = (scores.written || 0) * (weights.written / 100);
  const ptWeighted = (scores.performance || 0) * (weights.performance / 100);
  const qaWeighted = (scores.quarterly || 0) * (weights.quarterly / 100);

  // Return the sum, which is the Initial Grade to be passed to transmute()
  return parseFloat((wwWeighted + ptWeighted + qaWeighted).toFixed(2));
};