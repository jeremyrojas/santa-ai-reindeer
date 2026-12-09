'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { INTRO_TEXT, QUESTIONS, RESULTS, QUIZ_CONFIG } from '@/lib/quiz-content';
import { rankReindeer } from '@/lib/scoring-system';
import { ResultCard } from '@/components/ResultCard';
import Image from 'next/image';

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
      const [reindeerResult, closeSecond] = rankReindeer(newAnswers);
      setResult(reindeerResult);
      setRunnerUp(closeSecond);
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
        navigator.clipboard.writeText(`${shareText}\n\n#${hashtag} ${shareUrl}`).then(() => {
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

  if (!started) {
    return (
      <div className="survey-container has-profile">
        <div className="reindeer-profile">
          <Image 
            src="/images/santa.png"
            alt="Santa in his AI workshop with reindeer"
            width={200}
            height={200}
            className="reindeer-avatar"
            priority
          />
        </div>
        <h1 className="survey-header">{INTRO_TEXT.title}</h1>
        <p>{INTRO_TEXT.description}</p>
        <div className="button-container">
          <button onClick={handleStart} className="survey-button">
            {INTRO_TEXT.startButton}
          </button>
        </div>
      </div>
    );
  }

  const question = QUESTIONS.find(q => q.id === currentQuestion);
  if (!question) return null;

  const progress = (currentQuestion / QUIZ_CONFIG.totalQuestions) * 100;
  const selectedAnswer = answers[currentQuestion];

  return (
    <div className="survey-container quiz-question">
      {/* Header: Progress bar + Nav row (Back | Question X of Y | empty) */}
      <div className="quiz-header">
        {QUIZ_CONFIG.showProgressBar && (
          <div className="header-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="header-nav">
          <div className="header-left" />

          <div className="header-center">
            {QUIZ_CONFIG.showQuestionNumber && (
              <div className="question-number">
                <span className="ornament left">❄️</span>
                <span className="question-number-text">Question {currentQuestion} of {QUIZ_CONFIG.totalQuestions}</span>
                <span className="ornament right">❄️</span>
              </div>
            )}
          </div>

          <div className="header-right" />
        </div>
      </div>

      <h2 className="survey-header">{question.text}</h2>

      <div className="options-container" key={`question-${currentQuestion}`}>
        {question.options.map((option) => {
          const isSelected = selectedAnswer === option.id;
          return (
            <button
              key={option.id}
              onClick={() => handleAnswer(question.id, option.id)}
              className={`option-card ${isSelected ? 'option-card-selected' : ''}`}
            >
              {option.text}
              {isSelected && (
                <svg className="checkmark" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="survey-container"><p>Loading...</p></div>}>
      <QuizContent />
    </Suspense>
  );
}
