import { LightString } from '@/components/LightString';
import { Mascot } from '@/components/Mascot';
import { CREW_POSTER } from '@/lib/mascot-posters';
import { INTRO_TEXT, QUIZ_CONFIG } from '@/lib/quiz-content';

interface StartScreenProps {
  onStart: () => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const { totalQuestions } = QUIZ_CONFIG;

  return (
    <main className="screen">
      <LightString total={totalQuestions} lit={totalQuestions} label="String of Christmas lights" />
      <div className="showcase">
        <Mascot
          subject="SANTA_AND_CREW"
          poster={CREW_POSTER}
          alt="Santa with a laptop, surrounded by his nine AI reindeer"
        />
        <div className="showcase-text">
          <h1 className="screen-title start-title">{INTRO_TEXT.title}</h1>
          <p className="start-description">{INTRO_TEXT.description}</p>
          <button type="button" onClick={onStart} className="primary-button">
            {INTRO_TEXT.startButton}
          </button>
        </div>
      </div>
    </main>
  );
}
