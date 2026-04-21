"use client";

import { useState, useEffect, useCallback } from "react";
import { SetupScreen } from "@/components/setup-screen";
import { GameScreen } from "@/components/game-screen";
import type { Question, GameState, GameRecord, HistoryEntry } from "@/lib/game-types";

const RECORDS_STORAGE_KEY = "bul-bakalim-records";

export default function BulBakalimGame() {
  const [gameState, setGameState] = useState<GameState>({
    contestantName: "",
    timeLimit: 120,
    questions: [],
    currentQuestionIndex: 0,
    totalScore: 0,
    revealedLetters: [],
    questionScore: 0,
    timeRemaining: 120,
    isTimerRunning: false,
    gameStatus: "setup",
    history: [],
    letterHistory: [],
  });

  const [records, setRecords] = useState<GameRecord[]>([]);

  // Load records from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (stored) {
      try {
        setRecords(JSON.parse(stored));
      } catch {
        setRecords([]);
      }
    }
  }, []);

  // Save records to localStorage
  const saveRecords = useCallback((newRecords: GameRecord[]) => {
    setRecords(newRecords);
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(newRecords));
  }, []);

  // Initialize question state
  const initializeQuestion = useCallback((question: Question) => {
    const letterCount = question.answer.replace(/\s/g, "").length;
    return {
      revealedLetters: new Array(question.answer.length).fill(false),
      questionScore: letterCount * 100,
    };
  }, []);

  // Start game - show preview first
  const handleStartGame = useCallback(
    (contestantName: string, timeLimit: number, questions: Question[], initialScore: number) => {
      const firstQuestion = questions[0];
      const { revealedLetters, questionScore } = initializeQuestion(firstQuestion);

      setGameState({
        contestantName,
        timeLimit,
        questions,
        currentQuestionIndex: 0,
        totalScore: initialScore,
        revealedLetters,
        questionScore,
        timeRemaining: timeLimit,
        isTimerRunning: false,
        gameStatus: "preview",
        history: [],
        letterHistory: [],
      });
    },
    [initializeQuestion]
  );

  // Start the actual question (from preview)
  const handleStartQuestion = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      gameStatus: "playing",
      isTimerRunning: true,
      letterHistory: [],
    }));
  }, []);

  // Move to next question (from transition panel)
  const handleNextQuestion = useCallback(() => {
    const nextIndex = gameState.currentQuestionIndex + 1;
    const nextQuestion = gameState.questions[nextIndex];
    const { revealedLetters, questionScore } = initializeQuestion(nextQuestion);

    setGameState((prev) => ({
      ...prev,
      currentQuestionIndex: nextIndex,
      revealedLetters,
      questionScore,
      timeRemaining: prev.timeLimit,
      isTimerRunning: true,
      gameStatus: "playing",
      letterHistory: [],
    }));
  }, [gameState.currentQuestionIndex, gameState.questions, initializeQuestion]);

  // Reveal letter
  const handleRevealLetter = useCallback(
    (index: number) => {
      if (gameState.gameStatus !== "playing") return;

      const currentQuestion = gameState.questions[gameState.currentQuestionIndex];
      if (currentQuestion.answer[index] === " ") return;
      if (gameState.revealedLetters[index]) return;

      const newRevealed = [...gameState.revealedLetters];
      newRevealed[index] = true;

      setGameState((prev) => ({
        ...prev,
        revealedLetters: newRevealed,
        questionScore: Math.max(0, prev.questionScore - 100),
        letterHistory: [...prev.letterHistory, index],
      }));
    },
    [gameState.gameStatus, gameState.questions, gameState.currentQuestionIndex, gameState.revealedLetters]
  );

  // Undo letter reveal
  const handleUndoLetter = useCallback(() => {
    if (gameState.letterHistory.length === 0) return;

    const lastIndex = gameState.letterHistory[gameState.letterHistory.length - 1];
    const newRevealed = [...gameState.revealedLetters];
    newRevealed[lastIndex] = false;

    setGameState((prev) => ({
      ...prev,
      revealedLetters: newRevealed,
      questionScore: prev.questionScore + 100,
      letterHistory: prev.letterHistory.slice(0, -1),
    }));
  }, [gameState.letterHistory, gameState.revealedLetters]);

  // Save current state to history (for previous question navigation)
  const saveToHistory = useCallback(() => {
    const entry: HistoryEntry = {
      questionIndex: gameState.currentQuestionIndex,
      totalScore: gameState.totalScore,
      revealedLetters: [...gameState.revealedLetters],
      questionScore: gameState.questionScore,
      timeRemaining: gameState.timeRemaining,
    };

    setGameState((prev) => ({
      ...prev,
      history: [...prev.history, entry],
    }));
  }, [
    gameState.currentQuestionIndex,
    gameState.totalScore,
    gameState.revealedLetters,
    gameState.questionScore,
    gameState.timeRemaining,
  ]);

  // Go to transition or finish
  const goToTransitionOrFinish = useCallback((newTotalScore: number) => {
    const nextIndex = gameState.currentQuestionIndex + 1;

    if (nextIndex >= gameState.questions.length) {
      // Game finished - save record
      const newRecord: GameRecord = {
        id: crypto.randomUUID(),
        contestantName: gameState.contestantName,
        finalScore: newTotalScore,
        date: new Date().toISOString(),
      };
      saveRecords([newRecord, ...records]);

      setGameState((prev) => ({
        ...prev,
        totalScore: newTotalScore,
        gameStatus: "finished",
        isTimerRunning: false,
      }));
    } else {
      // Show transition panel
      setGameState((prev) => ({
        ...prev,
        totalScore: newTotalScore,
        gameStatus: "transition",
        isTimerRunning: false,
      }));
    }
  }, [
    gameState.currentQuestionIndex,
    gameState.questions,
    gameState.contestantName,
    records,
    saveRecords,
  ]);

  // Handle correct answer
  const handleCorrect = useCallback(() => {
    if (gameState.gameStatus !== "playing") return;

    saveToHistory();

    // Clear last answered question (no need to show answer for correct)
    setGameState((prev) => ({
      ...prev,
      lastAnsweredQuestion: undefined,
      lastAnswerWasWrong: false,
    }));

    const newTotalScore = gameState.totalScore + gameState.questionScore;
    goToTransitionOrFinish(newTotalScore);
  }, [gameState.gameStatus, gameState.totalScore, gameState.questionScore, saveToHistory, goToTransitionOrFinish]);

  // Handle wrong answer
  const handleWrong = useCallback(() => {
    if (gameState.gameStatus !== "playing") return;

    saveToHistory();

    const currentQuestion = gameState.questions[gameState.currentQuestionIndex];

    // Count opened letters
    const openedCount = gameState.revealedLetters.filter(Boolean).length;
    const newTotalScore = openedCount > 0 ? gameState.totalScore - openedCount * 100 : gameState.totalScore;

    // Store last answered question to show correct answer
    setGameState((prev) => ({
      ...prev,
      lastAnsweredQuestion: currentQuestion,
      lastAnswerWasWrong: true,
    }));

    goToTransitionOrFinish(newTotalScore);
  }, [gameState.gameStatus, gameState.revealedLetters, gameState.totalScore, gameState.questions, gameState.currentQuestionIndex, saveToHistory, goToTransitionOrFinish]);

  // Previous question (navigation)
  const handlePreviousQuestion = useCallback(() => {
    if (gameState.history.length === 0) return;

    const lastEntry = gameState.history[gameState.history.length - 1];

    setGameState((prev) => ({
      ...prev,
      currentQuestionIndex: lastEntry.questionIndex,
      totalScore: lastEntry.totalScore,
      revealedLetters: lastEntry.revealedLetters,
      questionScore: lastEntry.questionScore,
      timeRemaining: lastEntry.timeRemaining,
      history: prev.history.slice(0, -1),
      gameStatus: "playing",
      letterHistory: [],
    }));
  }, [gameState.history]);

  // Toggle timer
  const handleToggleTimer = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      isTimerRunning: !prev.isTimerRunning,
    }));
  }, []);

  // Update time
  const handleTimeUpdate = useCallback(
    (time: number) => {
      if (time <= 0 && gameState.gameStatus === "playing") {
        const currentQuestion = gameState.questions[gameState.currentQuestionIndex];
        const nextIndex = gameState.currentQuestionIndex + 1;
        const hasMoreQuestions = nextIndex < gameState.questions.length;

        // Apply penalty for opened letters (same as "Yanlış")
        const openedCount = gameState.revealedLetters.filter(Boolean).length;
        const newTotalScore = openedCount > 0 ? gameState.totalScore - openedCount * 100 : gameState.totalScore;

        // Store the current question to show correct answer
        setGameState((prev) => ({
          ...prev,
          timeRemaining: 0,
          isTimerRunning: false,
          totalScore: newTotalScore,
          lastAnsweredQuestion: currentQuestion,
          lastAnswerWasWrong: true,
        }));

        if (hasMoreQuestions) {
          // Go to transition panel - game continues
          setGameState((prev) => ({
            ...prev,
            gameStatus: "transition",
          }));
        } else {
          // No more questions - game finished, save record
          const newRecord: GameRecord = {
            id: crypto.randomUUID(),
            contestantName: gameState.contestantName,
            finalScore: newTotalScore,
            date: new Date().toISOString(),
          };
          saveRecords([newRecord, ...records]);

          setGameState((prev) => ({
            ...prev,
            gameStatus: "finished",
          }));
        }
      } else {
        setGameState((prev) => ({
          ...prev,
          timeRemaining: Math.max(0, time),
        }));
      }
    },
    [gameState.gameStatus, gameState.contestantName, gameState.totalScore, gameState.revealedLetters, gameState.questions, gameState.currentQuestionIndex, records, saveRecords]
  );

  // Update contestant name
  const handleUpdateContestantName = useCallback((name: string) => {
    setGameState((prev) => ({
      ...prev,
      contestantName: name,
    }));
  }, []);

  // Update total score
  const handleUpdateTotalScore = useCallback((score: number) => {
    setGameState((prev) => ({
      ...prev,
      totalScore: score,
    }));
  }, []);

  // New game
  const handleNewGame = useCallback(() => {
    setGameState({
      contestantName: "",
      timeLimit: 120,
      questions: [],
      currentQuestionIndex: 0,
      totalScore: 0,
      revealedLetters: [],
      questionScore: 0,
      timeRemaining: 120,
      isTimerRunning: false,
      gameStatus: "setup",
      history: [],
      letterHistory: [],
    });
  }, []);

  // Return to setup (without resetting all fields)
  const handleReturnToSetup = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      gameStatus: "setup",
      isTimerRunning: false,
      currentQuestionIndex: 0,
      revealedLetters: [],
      questionScore: 0,
      timeRemaining: prev.timeLimit,
      history: [],
      letterHistory: [],
    }));
  }, []);

  // Delete record
  const handleDeleteRecord = useCallback(
    (id: string) => {
      const newRecords = records.filter((r) => r.id !== id);
      saveRecords(newRecords);
    },
    [records, saveRecords]
  );

  // Edit record
  const handleEditRecord = useCallback(
    (id: string, newName: string) => {
      const newRecords = records.map((r) =>
        r.id === id ? { ...r, contestantName: newName } : r
      );
      saveRecords(newRecords);
    },
    [records, saveRecords]
  );

  if (gameState.gameStatus === "setup") {
    return (
      <SetupScreen
        onStartGame={handleStartGame}
        records={records}
        onDeleteRecord={handleDeleteRecord}
        onEditRecord={handleEditRecord}
      />
    );
  }

  return (
    <GameScreen
      gameState={gameState}
      onRevealLetter={handleRevealLetter}
      onCorrect={handleCorrect}
      onWrong={handleWrong}
      onUndoLetter={handleUndoLetter}
      onPreviousQuestion={handlePreviousQuestion}
      onToggleTimer={handleToggleTimer}
      onTimeUpdate={handleTimeUpdate}
      onNewGame={handleNewGame}
      onStartQuestion={handleStartQuestion}
      onNextQuestion={handleNextQuestion}
      onUpdateContestantName={handleUpdateContestantName}
      onUpdateTotalScore={handleUpdateTotalScore}
      onReturnToSetup={handleReturnToSetup}
    />
  );
}
