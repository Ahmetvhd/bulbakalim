"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Play,
  Pause,
  Check,
  X,
  RotateCcw,
  RefreshCw,
  Clock,
  Trophy,
  Star,
  ChevronRight,
  SkipBack,
  Home,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { GameState } from "@/lib/game-types";

interface GameScreenProps {
  gameState: GameState;
  onRevealLetter: (index: number) => void;
  onCorrect: () => void;
  onWrong: () => void;
  onUndoLetter: () => void;
  onPreviousQuestion: () => void;
  onToggleTimer: () => void;
  onTimeUpdate: (time: number) => void;
  onNewGame: () => void;
  onStartQuestion: () => void;
  onNextQuestion: () => void;
  onUpdateContestantName: (name: string) => void;
  onUpdateTotalScore: (score: number) => void;
  onReturnToSetup: () => void;
}

export function GameScreen({
  gameState,
  onRevealLetter,
  onCorrect,
  onWrong,
  onUndoLetter,
  onPreviousQuestion,
  onToggleTimer,
  onTimeUpdate,
  onNewGame,
  onStartQuestion,
  onNextQuestion,
  onUpdateContestantName,
  onUpdateTotalScore,
  onReturnToSetup,
}: GameScreenProps) {
  const currentQuestion = gameState.questions[gameState.currentQuestionIndex];
  const nextQuestion = gameState.questions[gameState.currentQuestionIndex + 1];
  const isGameFinished = gameState.gameStatus === "finished";
  const isPreview = gameState.gameStatus === "preview";
  const isTransition = gameState.gameStatus === "transition";
  const hasNoMoreQuestions =
    gameState.currentQuestionIndex >= gameState.questions.length;
  const canUndoLetter = gameState.letterHistory.length > 0;
  const canGoPrevious = gameState.history.length > 0;

  const [isEditingTimer, setIsEditingTimer] = useState(false);
  const [editTimerValue, setEditTimerValue] = useState("");
  const timerInputRef = useRef<HTMLInputElement>(null);

  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [isEditingScore, setIsEditingScore] = useState(false);
  const [editScoreValue, setEditScoreValue] = useState("");
  const scoreInputRef = useRef<HTMLInputElement>(null);

  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [showCurrentAnswer, setShowCurrentAnswer] = useState(false);

  // Reset answerRevealed when moving to a new question or changing game status
  useEffect(() => {
    setAnswerRevealed(false);
    setShowCurrentAnswer(false);
  }, [gameState.currentQuestionIndex, gameState.gameStatus]);

  const handleTimerClick = () => {
    if (isGameFinished) return;
    setEditTimerValue(gameState.timeRemaining.toString());
    setIsEditingTimer(true);
  };

  const applyTimerEdit = () => {
    const newTime = parseInt(editTimerValue, 10);
    if (!isNaN(newTime) && newTime >= 0) {
      onTimeUpdate(newTime);
    }
    setIsEditingTimer(false);
  };

  const handleTimerKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      applyTimerEdit();
    } else if (e.key === "Escape") {
      setIsEditingTimer(false);
    }
  };

  const handleTimerBlur = () => {
    applyTimerEdit();
  };

  const handleNameClick = () => {
    if (isGameFinished) return;
    setEditNameValue(gameState.contestantName);
    setIsEditingName(true);
  };

  const applyNameEdit = () => {
    if (editNameValue.trim()) {
      onUpdateContestantName(editNameValue.trim());
    }
    setIsEditingName(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      applyNameEdit();
    } else if (e.key === "Escape") {
      setIsEditingName(false);
    }
  };

  const handleNameBlur = () => {
    applyNameEdit();
  };

  const handleScoreClick = () => {
    if (isGameFinished) return;
    setEditScoreValue(gameState.totalScore.toString());
    setIsEditingScore(true);
  };

  const applyScoreEdit = () => {
    const newScore = parseInt(editScoreValue, 10);
    if (!isNaN(newScore)) {
      onUpdateTotalScore(newScore);
    }
    setIsEditingScore(false);
  };

  const handleScoreKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      applyScoreEdit();
    } else if (e.key === "Escape") {
      setIsEditingScore(false);
    }
  };

  const handleScoreBlur = () => {
    applyScoreEdit();
  };

  useEffect(() => {
    if (isEditingTimer && timerInputRef.current) {
      timerInputRef.current.focus();
      timerInputRef.current.select();
    }
  }, [isEditingTimer]);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  useEffect(() => {
    if (isEditingScore && scoreInputRef.current) {
      scoreInputRef.current.focus();
      scoreInputRef.current.select();
    }
  }, [isEditingScore]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (gameState.isTimerRunning && gameState.timeRemaining > 0 && gameState.gameStatus === "playing") {
      interval = setInterval(() => {
        onTimeUpdate(gameState.timeRemaining - 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState.isTimerRunning, gameState.timeRemaining, gameState.gameStatus, onTimeUpdate]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const renderLetterBoxes = useCallback(() => {
    if (!currentQuestion) return null;

    const letters = currentQuestion.answer.split("");

    return (
      <div className="flex flex-wrap justify-center gap-3">
        {letters.map((letter, index) => {
          const isRevealed = gameState.revealedLetters[index];
          const isSpace = letter === " ";

          if (isSpace) {
            return <div key={index} className="w-6" />;
          }

          return (
            <button
              key={index}
              onClick={() => !isRevealed && gameState.gameStatus === "playing" && onRevealLetter(index)}
              disabled={isRevealed || gameState.gameStatus !== "playing"}
              className={`
                flex h-16 w-14 items-center justify-center rounded-lg border-2 
                text-2xl font-bold uppercase transition-all duration-200
                ${
                  isRevealed
                    ? "border-primary bg-primary/20 text-primary cursor-default"
                    : "border-border bg-card hover:border-primary/50 hover:bg-primary/5 text-transparent cursor-pointer"
                }
                ${gameState.gameStatus !== "playing" ? "cursor-not-allowed opacity-60" : ""}
              `}
            >
              {isRevealed ? letter : "?"}
            </button>
          );
        })}
      </div>
    );
  }, [currentQuestion, gameState.revealedLetters, gameState.gameStatus, onRevealLetter]);

  // Preview Panel
  if (isPreview && currentQuestion) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <Card className="w-full max-w-2xl border-border bg-card">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-2">Oyun Hazır</h2>
              <p className="text-muted-foreground">Başlamak için butona tıklayın</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border">
                <span className="text-muted-foreground">Yarışmacı Adı Soyadı</span>
                <span className="font-semibold text-foreground">{gameState.contestantName}</span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border">
                <span className="text-muted-foreground">Mevcut Puan</span>
                <span className="font-bold text-2xl text-primary">{gameState.totalScore}</span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border">
                <span className="text-muted-foreground">Toplam Soru</span>
                <span className="font-semibold text-foreground">{gameState.questions.length}</span>
              </div>
            </div>

            <Button
              onClick={onStartQuestion}
              className="w-full mt-8 bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-6"
            >
              <Play className="mr-2 h-5 w-5" />
              Oyunu Başlat
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Transition Panel
  if (isTransition && nextQuestion) {
    const isTimeOut = gameState.timeRemaining === 0;
    
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <Card className="w-full max-w-2xl border-border bg-card">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-2">
                {isTimeOut ? "Süre Bitti!" : "Sonraki Soru"}
              </h2>
              <p className="text-muted-foreground">Hazır olduğunuzda devam edin</p>
            </div>

            <div className="space-y-6">
              {/* Show correct answer section if last answer was wrong */}
              {gameState.lastAnsweredQuestion && gameState.lastAnswerWasWrong && (
                answerRevealed ? (
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30">
                    <p className="text-muted-foreground text-sm mb-2">Doğru Cevap</p>
                    <p className="font-bold text-destructive text-2xl font-mono tracking-wider">
                      {gameState.lastAnsweredQuestion.answer}
                    </p>
                  </div>
                ) : (
                  <Button
                    onClick={() => setAnswerRevealed(true)}
                    variant="outline"
                    className="w-full border-destructive/50 text-destructive hover:bg-destructive/10"
                  >
                    Doğru Cevabı Göster
                  </Button>
                )
              )}

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border">
                <span className="text-muted-foreground">Yarışmacı Adı Soyadı</span>
                <span className="font-semibold text-foreground">{gameState.contestantName}</span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border">
                <span className="text-muted-foreground">Toplam Puan</span>
                <span className="font-bold text-2xl text-primary">{gameState.totalScore}</span>
              </div>
            </div>

            <Button
              onClick={onNextQuestion}
              className="w-full mt-8 bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-6"
            >
              <ChevronRight className="mr-2 h-5 w-5" />
              Sonraki Soruya Geç
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Game Finished - No more questions
  if (isTransition && !nextQuestion) {
    const isTimeOut = gameState.timeRemaining === 0;
    
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <Card className="w-full max-w-2xl border-primary bg-card">
          <CardContent className="p-8 text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground">
              {isTimeOut ? "Süre Bitti!" : "Oyun Bitti!"}
            </h2>
            
            {/* Show correct answer section if last answer was wrong */}
            {gameState.lastAnsweredQuestion && gameState.lastAnswerWasWrong && (
              answerRevealed ? (
                <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-left">
                  <p className="text-muted-foreground text-sm mb-2">Doğru Cevap</p>
                  <p className="font-bold text-destructive text-2xl font-mono tracking-wider">
                    {gameState.lastAnsweredQuestion.answer}
                  </p>
                </div>
              ) : (
                <Button
                  onClick={() => setAnswerRevealed(true)}
                  variant="outline"
                  className="mb-6 w-full border-destructive/50 text-destructive hover:bg-destructive/10"
                >
                  Doğru Cevabı Göster
                </Button>
              )
            )}

            <p className="mb-4 text-muted-foreground">
              {gameState.contestantName} için final puanı:
            </p>
            <p className="mb-6 text-6xl font-bold text-primary">{gameState.totalScore}</p>
            <Button
              onClick={onNewGame}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Yeni Oyun
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-5xl">
        {/* Return to Setup Button */}
        <div className="mb-4 flex justify-end">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-border text-muted-foreground hover:text-foreground"
              >
                <Home className="mr-2 h-4 w-4" />
                Hazırlık Ekranına Dön
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-foreground">Oyundan Çık</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  Oyundan çıkmak istediğinize emin misiniz? Mevcut oyun ilerlemeniz kaydedilmeyecek.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-border">İptal</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onReturnToSetup}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Evet, Çık
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Header */}
        <div className="mb-8 grid grid-cols-3 gap-4">
          {/* Contestant */}
          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-muted-foreground">Yarışmacı</p>
                {isEditingName ? (
                  <Input
                    ref={nameInputRef}
                    type="text"
                    value={editNameValue}
                    onChange={(e) => setEditNameValue(e.target.value)}
                    onKeyDown={handleNameKeyDown}
                    onBlur={handleNameBlur}
                    className="h-8 text-sm font-semibold bg-input border-primary"
                  />
                ) : (
                  <p
                    onClick={handleNameClick}
                    className="font-semibold text-card-foreground truncate cursor-pointer hover:opacity-70 transition-opacity"
                    title="Düzenlemek için tıklayın"
                  >
                    {gameState.contestantName}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Timer */}
          <Card
            className={`border-border bg-card ${
              gameState.timeRemaining <= 10 && gameState.timeRemaining > 0
                ? "border-destructive"
                : ""
            }`}
          >
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    gameState.timeRemaining <= 10 && gameState.timeRemaining > 0
                      ? "bg-destructive/20"
                      : "bg-accent/20"
                  }`}
                >
                  <Clock
                    className={`h-5 w-5 ${
                      gameState.timeRemaining <= 10 && gameState.timeRemaining > 0
                        ? "text-destructive"
                        : "text-accent"
                    }`}
                  />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Süre</p>
                  {isEditingTimer ? (
                    <Input
                      ref={timerInputRef}
                      type="number"
                      min="0"
                      value={editTimerValue}
                      onChange={(e) => setEditTimerValue(e.target.value)}
                      onKeyDown={handleTimerKeyDown}
                      onBlur={handleTimerBlur}
                      className="h-9 w-24 text-xl font-bold font-mono text-center bg-input border-primary"
                    />
                  ) : (
                    <p
                      onClick={handleTimerClick}
                      className={`text-2xl font-bold font-mono cursor-pointer hover:opacity-70 transition-opacity ${
                        gameState.timeRemaining <= 10 && gameState.timeRemaining > 0
                          ? "text-destructive"
                          : "text-card-foreground"
                      }`}
                      title="Düzenlemek için tıklayın"
                    >
                      {formatTime(gameState.timeRemaining)}
                    </p>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={onToggleTimer}
                disabled={isGameFinished}
                className="border-border"
              >
                {gameState.isTimerRunning ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Total Score */}
          <Card className="border-border bg-card">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                <Star className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Toplam Puan</p>
                {isEditingScore ? (
                  <Input
                    ref={scoreInputRef}
                    type="number"
                    value={editScoreValue}
                    onChange={(e) => setEditScoreValue(e.target.value)}
                    onKeyDown={handleScoreKeyDown}
                    onBlur={handleScoreBlur}
                    className="h-9 w-28 text-xl font-bold text-center bg-input border-primary"
                  />
                ) : (
                  <p
                    onClick={handleScoreClick}
                    className="text-2xl font-bold text-primary cursor-pointer hover:opacity-70 transition-opacity"
                    title="Düzenlemek için tıklayın"
                  >
                    {gameState.totalScore}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Game Over State */}
        {(isGameFinished || hasNoMoreQuestions) && (
          <Card className="mb-8 border-primary bg-card">
            <CardContent className="p-8 text-center">
              <h2 className="mb-4 text-3xl font-bold text-foreground">
                {gameState.timeRemaining === 0 ? "Süre Bitti!" : "Oyun Bitti!"}
              </h2>
              
              {/* Show correct answer section if last answer was wrong */}
              {gameState.lastAnsweredQuestion && gameState.lastAnswerWasWrong && (
                answerRevealed ? (
                  <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-left">
                    <p className="text-muted-foreground text-sm mb-2">Doğru Cevap</p>
                    <p className="font-bold text-destructive text-2xl font-mono tracking-wider">
                      {gameState.lastAnsweredQuestion.answer}
                    </p>
                  </div>
                ) : (
                  <Button
                    onClick={() => setAnswerRevealed(true)}
                    variant="outline"
                    className="mb-6 w-full border-destructive/50 text-destructive hover:bg-destructive/10"
                  >
                    Doğru Cevabı Göster
                  </Button>
                )
              )}

              <p className="mb-4 text-muted-foreground">
                {gameState.contestantName} için final puanı:
              </p>
              <p className="mb-6 text-6xl font-bold text-primary">
                {gameState.totalScore}
              </p>
              <Button
                onClick={onNewGame}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Yeni Oyun
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Question Area */}
        {!hasNoMoreQuestions && !isGameFinished && currentQuestion && gameState.gameStatus === "playing" && (
          <>
            <Card className="mb-6 border-border bg-card">
              <CardContent className="p-8">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Soru {gameState.currentQuestionIndex + 1} / {gameState.questions.length}
                  </span>
                  <span className="rounded-full bg-accent/20 px-4 py-1 text-sm font-medium text-accent">
                    Soru Puanı: {gameState.questionScore}
                  </span>
                </div>
                <h2 className="mb-8 text-center text-2xl font-semibold text-foreground">
                  {currentQuestion.question}
                </h2>
                {renderLetterBoxes()}

                {showCurrentAnswer && (
                  <div className="mt-6 p-4 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-muted-foreground text-sm mb-1">Cevap</p>
                      <p className="font-bold text-accent text-2xl font-mono tracking-wider">
                        {currentQuestion.answer}
                      </p>
                    </div>
                    <Button
                      onClick={() => setShowCurrentAnswer(false)}
                      variant="outline"
                      size="sm"
                      className="border-border"
                    >
                      <EyeOff className="mr-2 h-4 w-4" />
                      Kapat
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Controls */}
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                onClick={onCorrect}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg"
              >
                <Check className="mr-2 h-5 w-5" />
                Doğru
              </Button>
              <Button
                onClick={onWrong}
                variant="destructive"
                className="px-8 py-6 text-lg"
              >
                <X className="mr-2 h-5 w-5" />
                Yanlış
              </Button>
              <Button
                onClick={onUndoLetter}
                disabled={!canUndoLetter}
                variant="outline"
                className="border-border px-8 py-6 text-lg"
              >
                <RotateCcw className="mr-2 h-5 w-5" />
                Geri Al
              </Button>
              <Button
                onClick={onPreviousQuestion}
                disabled={!canGoPrevious}
                variant="outline"
                className="border-border px-8 py-6 text-lg"
              >
                <SkipBack className="mr-2 h-5 w-5" />
                Önceki Soru
              </Button>
              <Button
                onClick={() => setShowCurrentAnswer((prev) => !prev)}
                variant="outline"
                className="border-accent/50 text-accent hover:bg-accent/10 px-8 py-6 text-lg"
              >
                {showCurrentAnswer ? (
                  <>
                    <EyeOff className="mr-2 h-5 w-5" />
                    Cevabı Gizle
                  </>
                ) : (
                  <>
                    <Eye className="mr-2 h-5 w-5" />
                    Cevabı Gör
                  </>
                )}
              </Button>
            </div>
          </>
        )}

        {/* New Game Button when questions finished but not time */}
        {hasNoMoreQuestions && !isGameFinished && (
          <div className="text-center">
            <Button
              onClick={onNewGame}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Yeni Oyun
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
