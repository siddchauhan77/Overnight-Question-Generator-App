import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Wheel, Question, View } from '../types';
import { ChevronLeftIcon } from './icons';

interface SpinningWheelProps {
  wheel: Wheel;
  questions: Question[];
  lockInQuestion: (questionId: string) => void;
  setView: (view: View) => void;
}

const SpinningWheel: React.FC<SpinningWheelProps> = ({ wheel, questions, lockInQuestion, setView }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const spinIntervalRef = useRef<number | null>(null);

  const wheelQuestions = useMemo(() => {
    return questions.filter(q => wheel.questionIds.includes(q.id));
  }, [wheel, questions]);

  useEffect(() => {
    setIsSpinning(false);
    setSelectedQuestion(null);
    if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current);
    }
  }, [wheel.id]);

  const triggerHapticFeedback = (style: 'light' | 'medium' | 'heavy' | 'tick') => {
    if (window.navigator.vibrate) {
      try {
        switch (style) {
          case 'light': window.navigator.vibrate(50); break;
          case 'medium': window.navigator.vibrate(100); break;
          case 'heavy': window.navigator.vibrate([100, 50, 100]); break;
          case 'tick': window.navigator.vibrate(10); break;
          default: break;
        }
      } catch (e) {
        console.warn("Haptic feedback failed", e);
      }
    }
  };

  const playTickSound = () => {
    const audio = document.getElementById('tick-sound') as HTMLAudioElement;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => console.error("Audio playback failed", e));
    }
  };

  const spin = () => {
    if (isSpinning || wheelQuestions.length === 0) return;
    
    triggerHapticFeedback('medium');
    setIsSpinning(true);
    setSelectedQuestion(null);
    const winningIndex = Math.floor(Math.random() * wheelQuestions.length);
    const degreesPerSegment = 360 / wheelQuestions.length;
    
    const baseRotations = 5 * 360; 
    const targetRotation = 360 - (winningIndex * degreesPerSegment) - (degreesPerSegment / 2);

    const finalRotation = baseRotations + targetRotation;
    const randomOffset = (Math.random() - 0.5) * degreesPerSegment * 0.8;
    setRotation(finalRotation + randomOffset);

    const spinDuration = 6000;
    const ticks = wheelQuestions.length * 5;
    spinIntervalRef.current = window.setInterval(() => {
        triggerHapticFeedback('tick');
        playTickSound();
    }, spinDuration / ticks);

    setTimeout(() => {
      setIsSpinning(false);
      setSelectedQuestion(wheelQuestions[winningIndex]);
      triggerHapticFeedback('heavy');
      if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current);
      }
    }, spinDuration);
  };

  const handleLockIn = () => {
    if(selectedQuestion) {
        lockInQuestion(selectedQuestion.id);
    }
  }

  const renderWheel = () => (
    <div className="relative w-80 h-80 sm:w-96 sm:h-96 flex items-center justify-center">
        {/* Pointer */}
        <div 
            className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-0 h-0 z-20"
            style={{
            borderLeft: '15px solid transparent',
            borderRight: '15px solid transparent',
            borderBottom: '25px solid #F472B6', // A bright pink color
            }}
        />

        {/* The wheel itself */}
        <div 
            className="absolute w-full h-full rounded-full bg-black overflow-hidden shadow-2xl transition-transform duration-[6000ms]"
            style={{ transform: `rotate(${rotation}deg)`, transitionTimingFunction: 'cubic-bezier(0.1, 0.7, 0.3, 1)' }}
        >
            {wheelQuestions.map((q, i) => {
            const segmentRotation = (i / wheelQuestions.length) * 360;
            const skew = wheelQuestions.length > 1 ? 90 - 360 / wheelQuestions.length : 0;
            return (
                <div
                key={q.id}
                className="absolute w-1/2 h-1/2 origin-bottom-right"
                style={{
                    transform: `rotate(${segmentRotation}deg) skewY(${skew}deg)`,
                }}
                >
                <div 
                    className="absolute w-full h-full"
                    style={{ 
                    backgroundColor: '#8A2BE2', // Purple color
                    borderRight: wheelQuestions.length > 1 ? '2px solid black' : 'none',
                    }}
                />
                </div>
            )
            })}
        </div>
        
        {/* The white dots on the perimeter */}
        { wheelQuestions.length > 0 &&
            <div className="absolute w-full h-full">
            {wheelQuestions.map((_, i) => (
                <div 
                key={`dot-${i}`}
                className="absolute w-2 h-2 bg-white rounded-full left-1/2 -translate-x-1/2 top-0"
                style={{
                    transform: `rotate(${(i / wheelQuestions.length) * 360 - (360 / wheelQuestions.length / 2)}deg) translateY(-5px)`
                }}
                />
            ))}
            </div>
        }

        {/* Center Circle */}
        <div className="absolute w-20 h-20 bg-black rounded-full flex items-center justify-center z-10 border-2 border-gray-700">
            <span className="text-white font-bold text-lg tracking-wider">Q-WHEEL</span>
        </div>
    </div>
  )

  return (
    <div className="flex flex-col items-center justify-between min-h-screen text-white overflow-hidden bg-[#111111]">
        <header className="flex items-center justify-between w-full p-4 sm:p-6 z-20">
             <button 
                onClick={() => setView({ name: 'main' })} 
                className="p-3 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors"
                aria-label="Back to dashboard"
                >
                <ChevronLeftIcon />
            </button>
            <div/>
        </header>

      {!selectedQuestion ? (
        <>
            <main className="flex-grow flex flex-col items-center justify-center w-full px-4">
                <div className="text-center mb-10">
                    <div className="inline-block bg-gray-800/50 text-gray-300 text-xs px-3 py-1 rounded-full mb-4 border border-gray-700">
                        One spin every night
                    </div>
                    <h1 className="text-3xl font-bold tracking-wider uppercase">Choose your Question</h1>
                </div>
                {renderWheel()}
            </main>
          
            <footer className="w-full max-w-md text-center p-4 sm:p-6">
                <p className="text-gray-400 mb-6 text-sm">Spin the wheel to get a thought-provoking question for your next brainstorming session.</p>
                <button
                    onClick={spin}
                    disabled={isSpinning || wheelQuestions.length < 2}
                    className="w-full bg-violet-600 text-white font-bold py-4 rounded-full text-xl shadow-lg hover:bg-violet-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                >
                    {isSpinning ? 'Spinning...' : 'Spin the Wheel'}
                </button>
                {wheelQuestions.length < 2 && <p className="text-gray-400 mt-4 text-sm">Add at least 2 questions to this wheel to spin.</p>}
            </footer>
        </>
      ) : (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="relative w-full max-w-md text-center">
            {/* Decorative wheel behind the modal */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[80%] w-[200%] aspect-square opacity-20 pointer-events-none">
              <div className="relative w-full h-full">
                {Array.from({ length: 60 }).map((_, i) => (
                  <div
                    key={`line-${i}`}
                    className="absolute top-0 left-1/2 w-px h-1/2 bg-violet-300 origin-bottom"
                    style={{ transform: `translateX(-50%) rotate(${i * 6}deg)` }}
                  />
                ))}
              </div>
            </div>

            {/* Modal content */}
            <div className="glassmorphic p-8 rounded-lg shadow-2xl relative">
              <p className="text-gray-300 mb-2 text-lg">Your question for tonight is:</p>
              <h2 className="text-4xl sm:text-5xl font-extrabold mb-8">{selectedQuestion.text}</h2>
              <button
                onClick={handleLockIn}
                className="bg-green-500 text-white font-bold py-3 px-10 rounded-full text-xl shadow-lg hover:bg-green-400 transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-500/50"
              >
                Good Night
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpinningWheel;