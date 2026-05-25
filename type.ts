
export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}

export enum Quarter {
  Q1 = '1st Quarter',
  Q2 = '2nd Quarter',
  Q3 = '3rd Quarter',
  Q4 = '4th Quarter'
}

export enum ComponentType {
  WW = 'Written Works',
  PT = 'Performance Tasks',
  QA = 'Quarterly Assessment'
}

export interface Activity {
  id: string;
  type: ComponentType;
  name: string; // e.g., "WW1"
  hps: number; // Highest Possible Score
}

export interface Student {
  id: string;
  name: string;
  gender: Gender;
}

export interface GradingWeights {
  ww: number;
  pt: number;
  qa: number;
}

export interface ScoreRecord {
  studentId: string;
  activityId: string;
  score: number | null;
}

export interface AttendanceRecord {
  date: string;
  records: { [studentId: string]: 'P' | 'A' | 'L' }; // Present, Absent, Late
}

export interface ClassRecord {
  id: string;
  subject: string;
  gradeLevel: number;
  section: string;
  schoolYear: string;
  category: string; // Added for DepEd weighting
  quarter: Quarter;
  weights: GradingWeights;
  students: Student[];
  activities: Activity[];
  scores: ScoreRecord[];
  attendance: AttendanceRecord[];
  manualQuarterlyGrades?: { [studentId: string]: number | null };
  isMAPEH?: boolean;
  subSubjects?: {
    Music: string; // ClassRecord ID
    Arts: string;
    PE: string;
    Health: string;
  };
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'ADMIN' | 'TEACHER';
}

// Backend Subject model for Admin Dashboard display
export interface Subject {
  id: string;
  title: string;
  category: string;
  teacherId: string;
  teacher: {
    name: string;
  };
  gradeLevel: number;
  section: string;
  quarter: string;
  schoolYear: string;
  // Weights are not directly returned by getClasses, but are part of the model
}
