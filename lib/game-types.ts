export interface Question {
  id: string;
  question: string;
  answer: string;
}

export interface GameState {
  contestantName: string;
  timeLimit: number;
  questions: Question[];
  currentQuestionIndex: number;
  totalScore: number;
  revealedLetters: boolean[];
  questionScore: number;
  timeRemaining: number;
  isTimerRunning: boolean;
  gameStatus: "setup" | "preview" | "playing" | "transition" | "finished";
  history: HistoryEntry[];
  letterHistory: number[];
  lastAnsweredQuestion?: Question;
  lastAnswerWasWrong?: boolean;
}

export interface HistoryEntry {
  questionIndex: number;
  totalScore: number;
  revealedLetters: boolean[];
  questionScore: number;
  timeRemaining: number;
}

export interface GameRecord {
  id: string;
  contestantName: string;
  finalScore: number;
  date: string;
}
