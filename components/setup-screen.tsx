"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Play, Edit2, Check, X, ChevronUp, ChevronDown } from "lucide-react";
import type { Question, GameRecord } from "@/lib/game-types";

interface SetupScreenProps {
  onStartGame: (
    contestantName: string,
    timeLimit: number,
    questions: Question[],
    initialScore: number
  ) => void;
  records: GameRecord[];
  onDeleteRecord: (id: string) => void;
  onEditRecord: (id: string, newName: string) => void;
}

export function SetupScreen({
  onStartGame,
  records,
  onDeleteRecord,
  onEditRecord,
}: SetupScreenProps) {
  const [contestantName, setContestantName] = useState("");
  const [timeLimit, setTimeLimit] = useState(120);
  const [initialScore, setInitialScore] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editingQuestionText, setEditingQuestionText] = useState("");
  const [editingAnswerText, setEditingAnswerText] = useState("");

  const handleAddQuestion = () => {
    if (currentQuestion.trim() && currentAnswer.trim()) {
      const newQuestion: Question = {
        id: crypto.randomUUID(),
        question: currentQuestion.trim(),
        answer: currentAnswer.trim().toUpperCase(),
      };
      setQuestions([...questions, newQuestion]);
      setCurrentQuestion("");
      setCurrentAnswer("");
    }
  };

  const handleRemoveQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleStartGame = () => {
    if (contestantName.trim() && timeLimit > 0 && questions.length > 0) {
      onStartGame(contestantName.trim(), timeLimit, questions, initialScore);
    }
  };

  const handleStartEdit = (record: GameRecord) => {
    setEditingRecordId(record.id);
    setEditingName(record.contestantName);
  };

  const handleSaveEdit = (id: string) => {
    if (editingName.trim()) {
      onEditRecord(id, editingName.trim());
    }
    setEditingRecordId(null);
    setEditingName("");
  };

  const handleCancelEdit = () => {
    setEditingRecordId(null);
    setEditingName("");
  };

  const handleStartEditQuestion = (q: Question) => {
    setEditingQuestionId(q.id);
    setEditingQuestionText(q.question);
    setEditingAnswerText(q.answer);
  };

  const handleSaveEditQuestion = (id: string) => {
    if (editingQuestionText.trim() && editingAnswerText.trim()) {
      setQuestions(
        questions.map((q) =>
          q.id === id
            ? {
                ...q,
                question: editingQuestionText.trim(),
                answer: editingAnswerText.trim().toUpperCase(),
              }
            : q
        )
      );
    }
    setEditingQuestionId(null);
    setEditingQuestionText("");
    setEditingAnswerText("");
  };

  const handleCancelEditQuestion = () => {
    setEditingQuestionId(null);
    setEditingQuestionText("");
    setEditingAnswerText("");
  };

  const handleMoveQuestion = (index: number, direction: "up" | "down") => {
    const newQuestions = [...questions];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newQuestions.length) return;
    [newQuestions[index], newQuestions[targetIndex]] = [
      newQuestions[targetIndex],
      newQuestions[index],
    ];
    setQuestions(newQuestions);
  };

  const canStartGame =
    contestantName.trim() && timeLimit > 0 && questions.length > 0;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-foreground">
            Bul Bakalım
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Kelime Tahmin Oyunu
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Setup Form */}
          <div className="space-y-6">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-xl text-card-foreground">
                  Hazırlık Ekranı
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Contestant Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Yarışmacı Adı Soyadı
                  </label>
                  <Input
                    value={contestantName}
                    onChange={(e) => setContestantName(e.target.value)}
                    placeholder="Adı ve soyadını girin"
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                {/* Initial Score */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Başlangıç Puanı
                  </label>
                  <Input
                    type="number"
                    value={initialScore}
                    onChange={(e) => setInitialScore(parseInt(e.target.value) || 0)}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                {/* Time Limit */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Süre (saniye)
                  </label>
                  <Input
                    type="number"
                    value={timeLimit}
                    onChange={(e) =>
                      setTimeLimit(Math.max(1, parseInt(e.target.value) || 0))
                    }
                    min={1}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                {/* Add Question */}
                <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
                  <h3 className="font-medium text-foreground">Soru Ekle</h3>
                  <div className="space-y-3">
                    <Input
                      value={currentQuestion}
                      onChange={(e) => setCurrentQuestion(e.target.value)}
                      placeholder="Soru"
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                    <Input
                      value={currentAnswer}
                      onChange={(e) => setCurrentAnswer(e.target.value)}
                      placeholder="Cevap"
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                    <Button
                      onClick={handleAddQuestion}
                      disabled={!currentQuestion.trim() || !currentAnswer.trim()}
                      className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Soru Ekle
                    </Button>
                  </div>
                </div>

                {/* Questions List */}
                {questions.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-medium text-foreground">
                      Sorular ({questions.length})
                    </h3>
                    <div className="max-h-80 space-y-2 overflow-y-auto">
                      {questions.map((q, index) => (
                        <div
                          key={q.id}
                          className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-3"
                        >
                          {editingQuestionId === q.id ? (
                            <div className="flex-1 space-y-2">
                              <Input
                                value={editingQuestionText}
                                onChange={(e) => setEditingQuestionText(e.target.value)}
                                placeholder="Soru"
                                className="bg-input border-border text-foreground"
                                autoFocus
                              />
                              <Input
                                value={editingAnswerText}
                                onChange={(e) => setEditingAnswerText(e.target.value)}
                                placeholder="Cevap"
                                className="bg-input border-border text-foreground"
                              />
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSaveEditQuestion(q.id)}
                                  className="text-primary hover:text-primary hover:bg-primary/10"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Kaydet
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={handleCancelEditQuestion}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  İptal
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-col gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleMoveQuestion(index, "up")}
                                  disabled={index === 0}
                                  className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                >
                                  <ChevronUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleMoveQuestion(index, "down")}
                                  disabled={index === questions.length - 1}
                                  className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                >
                                  <ChevronDown className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">
                                  {index + 1}. {q.question}
                                </p>
                                <p className="mt-1 text-sm text-primary font-mono">
                                  {q.answer}
                                </p>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleStartEditQuestion(q)}
                                  className="shrink-0 text-muted-foreground hover:text-foreground"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveQuestion(q.id)}
                                  className="shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Start Game Button */}
                <Button
                  onClick={handleStartGame}
                  disabled={!canStartGame}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-6"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Oyunu Başlat
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Records */}
          <div>
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-xl text-card-foreground">
                  Kayıtlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                {records.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Henüz kayıt yok
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {records.map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-4"
                      >
                        {editingRecordId === record.id ? (
                          <div className="flex flex-1 items-center gap-2">
                            <Input
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              className="flex-1 bg-input border-border text-foreground"
                              autoFocus
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleSaveEdit(record.id)}
                              className="text-primary hover:text-primary hover:bg-primary/10"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={handleCancelEdit}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {record.contestantName}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(record.date).toLocaleDateString("tr-TR")}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-primary">
                                {record.finalScore}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                puan
                              </p>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleStartEdit(record)}
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onDeleteRecord(record.id)}
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
