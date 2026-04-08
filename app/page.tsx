"use client";

import { useEffect, useState } from "react";
import { useNoteStore } from "@/store/useNoteStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import Flashcard from "@/components/Flashcard";
import { fsrs, createEmptyCard, Rating, Card as FSRSCard } from "ts-fsrs";

const f = fsrs({});

export default function Home() {
  const { notes, fetchNotes, addNote, updateNoteFsrs } = useNoteStore();

  const [word, setWord] = useState("");
  const [reading, setReading] = useState("");
  const [meaning, setMeaning] = useState("");

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSave = async () => {
    if (!word || !meaning) return;
    await addNote({ word, reading, meaning });
    setWord("");
    setReading("");
    setMeaning("");
  };

  const handleRate = async (noteId: string, ratingString: 'again' | 'hard' | 'good' | 'easy') => {
    const ratingMap: Record<'again' | 'hard' | 'good' | 'easy', Rating> = {
      again: Rating.Again,
      hard: Rating.Hard,
      good: Rating.Good,
      easy: Rating.Easy,
    };

    // 1. 평가할 단어 찾기
    const noteToReview = notes.find(n => n.id === noteId);
    if (!noteToReview) return;

    // 2. DB에 있던 기존 FSRS 데이터 꺼내오기 (없으면 새 카드 생성)
    const currentCard: FSRSCard = noteToReview.state !== undefined && noteToReview.state !== null ? {
      due: new Date(noteToReview.due!),
      state: noteToReview.state,
      stability: noteToReview.stability!,
      difficulty: noteToReview.difficulty!,
      elapsed_days: noteToReview.elapsedDays!,
      scheduled_days: noteToReview.scheduledDays!,
      reps: noteToReview.reps!,
      lapses: noteToReview.lapses!
    } : createEmptyCard();

    const now = new Date();

    // 3. FSRS 알고리즘 돌려서 다음 상태 계산
    const schedulingCards = f.repeat(currentCard, now);
    const nextCardState = schedulingCards[ratingMap[ratingString]].card;

    // 4. 계산된 결과를 백엔드 DB로 전송 (영구 저장!)
    await updateNoteFsrs(noteId, {
      ...noteToReview,
      due: nextCardState.due.toISOString(),
      state: nextCardState.state,
      stability: nextCardState.stability,
      difficulty: nextCardState.difficulty,
      elapsedDays: nextCardState.elapsed_days,
      scheduledDays: nextCardState.scheduled_days,
      reps: nextCardState.reps,
      lapses: nextCardState.lapses
    });
  };

  // 💡 핵심 로직: 새 단어이거나, 복습 예정일(due)이 현재 시간보다 과거인 단어만 필터링
  const now = new Date();
  const dueNotes = notes.filter(note => {
    if (!note.due) return true; // 아직 한 번도 복습 안 한 새 단어
    return new Date(note.due) <= now; // 복습 시간이 된 단어
  });

  return (
      <div className="max-w-xl mx-auto mt-10 p-4 space-y-12">
        <h1 className="text-3xl font-bold text-center">학습 대시보드</h1>

        <Card>
          <CardContent className="flex flex-col gap-4 p-6">
            <Input placeholder="한자 (예: 壊)" value={word} onChange={(e) => setWord(e.target.value)} />
            <Input placeholder="요미가나 (예: こわ)" value={reading} onChange={(e) => setReading(e.target.value)} />
            <Input placeholder="뜻 (예: 부수다)" value={meaning} onChange={(e) => setMeaning(e.target.value)} />
            <Button onClick={handleSave} className="w-full">단어 추가하기</Button>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <h2 className="text-xl font-semibold">
            오늘의 복습 단어 (남은 단어: {dueNotes.length}개)
          </h2>
          {dueNotes.length === 0 ? (
              <p className="text-gray-500 text-center py-10">🎉 축하합니다! 오늘의 복습을 모두 마쳤습니다.</p>
          ) : (
              dueNotes.map((note) => (
                  <Flashcard
                      key={note.id}
                      note={note}
                      onRate={(rating) => handleRate(note.id!, rating)}
                  />
              ))
          )}
        </div>
      </div>
  );
}