/**
 * DepEd Weights per Subject Category
 */
export const WEIGHTS = {
    CORE: { ww: 0.30, pt: 0.50, qa: 0.20 },
    SCIENCE_MATH: { ww: 0.40, pt: 0.40, qa: 0.20 },
    MAPEH_TLE_EPP: { ww: 0.20, pt: 0.60, qa: 0.20 }
};

/**
 * Official DepEd Transmutation Table Logic
 * Based on DepEd Order No. 8, s. 2015
 */
export const transmute = (initialGrade) => {
    const table = [
        { min: 98.40, grade: 99 }, { min: 96.80, grade: 98 }, { min: 95.20, grade: 97 },
        { min: 93.60, grade: 96 }, { min: 92.00, grade: 95 }, { min: 90.40, grade: 94 },
        { min: 88.80, grade: 93 }, { min: 87.20, grade: 92 }, { min: 85.60, grade: 91 },
        { min: 84.00, grade: 90 }, { min: 82.40, grade: 89 }, { min: 80.80, grade: 88 },
        { min: 79.20, grade: 87 }, { min: 77.60, grade: 86 }, { min: 76.00, grade: 85 },
        { min: 74.40, grade: 84 }, { min: 72.80, grade: 83 }, { min: 71.20, grade: 82 },
        { min: 69.60, grade: 81 }, { min: 68.00, grade: 80 }, { min: 66.40, grade: 79 },
        { min: 64.80, grade: 78 }, { min: 63.20, grade: 77 }, { min: 61.60, grade: 76 },
        { min: 60.00, grade: 75 }
    ];

    if (initialGrade === 100) return 100;
    
    const match = table.find(range => initialGrade >= range.min);
    if (match) return match.grade;

    // For failing grades (Below 60 initial score)
    // Usually mapped linearly between 60-74
    return Math.floor((initialGrade / 60) * 15) + 60;
};

export const getDescriptor = (grade) => {
    if (grade >= 90) return 'Outstanding';
    if (grade >= 85) return 'Very Satisfactory';
    if (grade >= 80) return 'Satisfactory';
    if (grade >= 75) return 'Fairly Satisfactory';
    return 'Did Not Meet Expectations';
};

export const calculateFinalGrade = (scores, weights) => {
    const activeWeights = weights || WEIGHTS.CORE;
    
    // 1. Calculate Weighted Raw Score
    const rawScore = 
        (scores.writtenWork * activeWeights.ww) +
        (scores.perfTask * activeWeights.pt) +
        (scores.quarterlyExam * activeWeights.qa);
    
    // 2. Transmute the Raw Score
    return transmute(rawScore);
};