// lib/ai-types.ts

export type Answers = {
  interests: string;
  strengths: string;
  cgpa: string;
  favoriteSubjects: string;
  longTermGoal: string;
};

export type CareerSuggestion = {
  title: string;
  fitScore: number;
  explanation: string;
  skills: string[];
  resources: { title: string; url: string }[];
};

export type CareerResponse = {
  careers: CareerSuggestion[];
};
