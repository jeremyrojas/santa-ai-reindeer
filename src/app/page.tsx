'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { QUESTIONS, RESULTS, QUIZ_CONFIG } from '@/lib/quiz-content';
import { rankReindeer } from '@/lib/scoring-system';
import { trackQuizFinished } from '@/lib/quiz-analytics';
import { ResultCard } from '@/components/ResultCard';
import { QuestionScreen } from '@/components/QuestionScreen';
import { StartScreen } from '@/components/StartScreen';

function QuizContent() {
  const searchParams = useSearchParams();
  const resultFromUrl = searchParams?.get('result') || null;

  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<string | null>(null);
  const [runnerUp, setRunnerUp] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  
  // Track if URL result has been processed (only process once on mount)
  const hasProcessedUrlResult = useRef(false);

  useEffect(() => {
    // Only process URL result once, and only if user hasn't started the quiz
    if (!hasProcessedUrlResult.current && resultFromUrl && RESULTS[resultFromUrl as keyof typeof RESULTS]) {
      hasProcessedUrlResult.current = true;
      setResult(resultFromUrl);
      // Clear the URL to prevent sharing the wrong link (without OG tags)
      window.history.replaceState({}, '', '/');
    }
  }, [resultFromUrl]);

  // Every screen starts at the top, even if the previous one was scrolled
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentQuestion, result]);

  const handleStart = () => {
    hasProcessedUrlResult.current = true;  // Prevent URL result from overriding
    setResult(null);
    setStarted(true);
    setCurrentQuestion(1);
  };

  const handleAnswer = (questionId: number, answerId: string) => {
    const newAnswers = { ...answers, [questionId]: answerId };
    setAnswers(newAnswers);

    if (questionId === QUIZ_CONFIG.totalQuestions) {
      const ranking = rankReindeer(newAnswers);
      setResult(ranking[0]);
      setRunnerUp(ranking[1]);
      trackQuizFinished(newAnswers, ranking);
    } else {
      setCurrentQuestion(questionId + 1);
    }
  };

  const handleRetake = () => {
    setStarted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
    setRunnerUp(null);
  };

  const handleShare = (platform: string) => {
    const resultData = result ? RESULTS[result as keyof typeof RESULTS] : null;
    if (!resultData) return;

    const shareText = resultData.shareText;
    const reindeerSlug = result?.toLowerCase();
    const shareUrl = `${QUIZ_CONFIG.shareBaseUrl}/result/${reindeerSlug}`;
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
