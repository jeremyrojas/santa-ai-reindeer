'use client';

import { useState, useEffect, useLayoutEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { QUESTIONS, RESULTS, QUIZ_CONFIG, type ReindeerId } from '@/lib/quiz-content';
import { rankReindeer } from '@/lib/scoring-system';
import { trackAnswer, trackQuizFinished, trackQuizStarted, trackRetake, trackShare } from '@/lib/quiz-analytics';
import { clearSavedResult, isReindeerId, parseSavedResult, readSavedResult, reindeerPath, saveResult } from '@/lib/saved-result';
import { ResultCard } from '@/components/ResultCard';
import { QuestionScreen } from '@/components/QuestionScreen';
import { StartScreen } from '@/components/StartScreen';

function QuizContent() {
  const router = useRouter();
  const resultFromUrl = useSearchParams().get('result');
  // Older links to a reindeer, from before each one had its own page
  const linkedReindeer = isReindeerId(resultFromUrl) ? resultFromUrl : null;

  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<ReindeerId | null>(null);
  const [runnerUp, setRunnerUp] = useState<ReindeerId | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    if (linkedReindeer) router.replace(reindeerPath(linkedReindeer));
  }, [linkedReindeer, router]);

  // Coming back from another reindeer's page. A layout effect, so the start screen never flashes first.
  useLayoutEffect(() => {
    const saved = parseSavedResult(readSavedResult());
    if (!saved) return;
    setResult(saved.result);
    setRunnerUp(saved.runnerUp);
  }, []);

  // Every screen starts at the top, even if the previous one was scrolled
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentQuestion, result]);

  const handleStart = () => {
    setStarted(true);
    setCurrentQuestion(1);
    trackQuizStarted();
  };

  const handleAnswer = (questionId: number, answerId: string) => {
    const newAnswers = { ...answers, [questionId]: answerId };
    setAnswers(newAnswers);
    trackAnswer(questionId, answerId);

    if (questionId === QUIZ_CONFIG.totalQuestions) {
      const ranking = rankReindeer(newAnswers);
      const [winner, second] = ranking;
      setResult(winner);
      setRunnerUp(second);
      saveResult({ result: winner, runnerUp: second });
      trackQuizFinished(ranking);
    } else {
      setCurrentQuestion(questionId + 1);
    }
  };

  const handleRetake = () => {
    trackRetake();
    clearSavedResult();
    setStarted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
    setRunnerUp(null);
  };

  const handleShare = (platform: string) => {
    if (!result) return;
    trackShare(platform, result);

    const { shareText } = RESULTS[result];
    const shareUrl = `${QUIZ_CONFIG.shareBaseUrl}${reindeerPath(result)}`;
    const hashtag = QUIZ_CONFIG.shareHashtag;

    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}&hashtags=${hashtag}`);
        break;
      case 'facebook':
        const fbHashtag = encodeURIComponent(hashtag);
        const fbShareText = `${shareText}\n\n#${hashtag}`;
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&hashtag=%23${fbHashtag}&quote=${encodeURIComponent(fbShareText)}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n#${hashtag} ${shareUrl}`)}`);
        break;
      case 'copy':
        navigator.clipboard.writeText(shareUrl).then(() => {
          alert('Link copied to clipboard!');
        });
        break;
    }
  };

  if (linkedReindeer) return <main className="screen" />;

  if (result) {
    return (
      <ResultCard
        result={result}
        runnerUp={runnerUp}
        onRetake={handleRetake}
        showShareModal={showShareModal}
        setShowShareModal={setShowShareModal}
        handleShare={handleShare}
      />
    );
  }

  if (!started) return <StartScreen onStart={handleStart} />;

  const question = QUESTIONS.find(q => q.id === currentQuestion);
  if (!question) return null;

  return (
    <QuestionScreen
      key={question.id}
      question={question}
      total={QUIZ_CONFIG.totalQuestions}
      onAnswer={handleAnswer}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="screen" />}>
      <QuizContent />
    </Suspense>
  );
}
