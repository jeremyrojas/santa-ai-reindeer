'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { LightString } from '@/components/LightString';
import { getPoster } from '@/lib/mascot-posters';
import type { QuizQuestion } from '@/lib/quiz-content';

/** Long enough to see the picked answer light up, short enough not to slow anyone down. */
const PICK_HIGHLIGHT_MS = 350;

interface QuestionScreenProps {
  question: QuizQuestion;
  total: number;
  onAnswer: (questionId: number, answerId: string) => void;
}

/** Render with `key={question.id}` so each question starts with nothing picked. */
export function QuestionScreen({ question, total, onAnswer }: QuestionScreenProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const handlePick = (answerId: string) => {
    if (timer.current) return;
    setPicked(answerId);
    timer.current = setTimeout(() => onAnswer(question.id, answerId), PICK_HIGHLIGHT_MS);
  };

  return (
    <main className="screen question-screen">
      <LightString total={total} lit={question.id} label={`Question ${question.id} of ${total}`} />

      <div className="question-body">
        <h2 className="screen-title question-title">{question.text}</h2>
        <div className="options">
          {question.options.map(option => (
            <button
              key={option.id}
              type="button"
              onClick={() => handlePick(option.id)}
              aria-pressed={picked === option.id}
              className={`option ${picked === option.id ? 'option-picked' : ''}`}
            >
              <span className="option-letter" aria-hidden="true">{option.id}</span>
              <span className="option-text">{option.text}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="question-scene">
        <div className="snow-hill" />
        <Image className="question-host" src={getPoster(question.host)} alt="" width={660} height={660} priority />
        <p className="lit-count" aria-hidden="true">{question.id} of {total} lit</p>
      </div>
    </main>
  );
}
