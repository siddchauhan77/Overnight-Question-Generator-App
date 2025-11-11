import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Wheel, Question, View } from '../types';
import { BookOpenIcon, PlusIcon, CogIcon, StarIcon } from './icons';

interface MainScreenProps {
  activeWheel: Wheel;
  allWheels: Wheel[];
  questions: Question[];
  setActiveWheelId: (id: string) => void;
  lockInQuestion: (questionId: string) => void;
  setView: (view: View) => void;
  setEditingQuestion: (q: { id?: string; text: string }) => void;
}

const MainScreen: React.FC<MainScreenProps> = ({ 
    activeWheel, 
    allWheels, 
    questions, 
    setActiveWheelId, 
    lockInQuestion, 
    setView, 
    setEditingQuestion 
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const spinIntervalRef = useRef<number | null>(null);

  const wheelQuestions = useMemo(() => {
    return questions.filter(q => activeWheel.questionIds.includes(q.id));
  }, [activeWheel, questions]);
  
  // Reset component state when the active wheel changes
  useEffect(() => {
    setIsSpinning(false);
    setSelectedQuestion(null);
    if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current);
    }
  }, [activeWheel.id]);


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

    // Haptic/Audio ticks during spin
    const spinDuration = 6000;
    const ticks = wheelQuestions.length * 5; // Ticks per rotation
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
  
  const isAllQuestions = activeWheel.id === 'all-questions-virtual-wheel';

  return (
    <div className="flex flex-col h-screen overflow-hidden">
        <header className="flex justify-between items-center p-4 sm:p-6 flex-shrink-0">
            <h1 className="text-xl sm:text-2xl font-bold text-white">The Overnight Question Wheel</h1>
            <div className="flex items-center gap-2">
                 <button
                    onClick={() => isAllQuestions ? setView({name: 'wheelEditor'}) : setView({ name: 'wheelEditor', wheelId: activeWheel.id })}
                    className="p-3 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors"
                    aria-label="Edit current wheel"
                    disabled={isAllQuestions}
                    title={isAllQuestions ? "Cannot edit this wheel" : "Edit wheel"}
                 >
                    <CogIcon className={`w-6 h-6 ${isAllQuestions ? 'text-gray-500' : ''}`}/>
                </button>
                <button
                    onClick={() => setView({ name: 'questionBank' })}
                    className="p-3 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors"
                    aria-label="Open Question Bank"
                >
                    <BookOpenIcon />
                </button>
            </div>
        </header>

        <main className="flex-grow flex flex-col items-center justify-center relative p-4">
             <div className="relative w-56 h-56 rounded-full mb-8 flex items-center justify-center">
                {/* Pointer */}
                <div 
                    className="absolute top-[-5px] left-1/2 -translate-x-1/2 w-0 h-0 z-20"
                    style={{
                    borderLeft: '10px solid transparent',
                    borderRight: '10px solid transparent',
                    borderBottom: '20px solid #F472B6', // pink
                    }}
                />

                {/* The wheel itself */}
                <div 
                    className="absolute w-full h-full rounded-full bg-black overflow-hidden shadow-xl transition-transform duration-[6000ms]"
                    style={{ transform: `rotate(${rotation}deg)`, transitionTimingFunction: 'cubic-bezier(0.1, 0.7, 0.3, 1)' }}
                >
                    {wheelQuestions.map((q, i) => {
                    const segmentRotation = (i / wheelQuestions.length) * 360;
                    const skew = wheelQuestions.length > 1 ? 90 - 360 / wheelQuestions.length : 0;
                    return (
                        <div
                        key={q.id}
                        className="absolute w-1/2 h-1/2 origin-bottom-right"
                        style={{ transform: `rotate(${segmentRotation}deg) skewY(${skew}deg)` }}
                        >
                        <div 
                            className="absolute w-full h-full"
                            style={{ 
                            backgroundColor: '#8A2BE2', // Purple
                            borderRight: wheelQuestions.length > 1 ? '1px solid black' : 'none'
                            }}
                        />
                        </div>
                    )
                    })}
                </div>
                
                { wheelQuestions.length > 0 &&
                    <div className="absolute w-full h-full">
                        {wheelQuestions.map((_, i) => (
                            <div 
                            key={`dot-${i}`}
                            className="absolute w-1.5 h-1.5 bg-white rounded-full left-1/2 -translate-x-1/2 top-0"
                            style={{
                                transform: `rotate(${(i / wheelQuestions.length) * 360 - (360 / wheelQuestions.length / 2)}deg) translateY(-3px)`
                            }}
                            />
                        ))}
                    </div>
                }

                {/* Center Circle */}
                <div className="absolute w-14 h-14 bg-black rounded-full flex items-center justify-center z-10 border border-gray-700">
                    <span className="text-white font-bold text-sm tracking-wider">Q-WHEEL</span>
                </div>
            </div>
          
            <button
                onClick={spin}
                disabled={isSpinning || wheelQuestions.length < 2}
                className="bg-violet-600 text-white font-bold py-4 px-12 rounded-full text-xl shadow-lg hover:bg-violet-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all transform hover:scale-105"
            >
                {isSpinning ? 'Spinning...' : 'Spin the Wheel'}
            </button>
            {wheelQuestions.length < 2 && <p className="text-gray-400 mt-4">Add at least 2 questions to this wheel to spin.</p>}
        </main>
        
        <footer className="w-full p-4 flex-shrink-0 bg-black/10">
             <div className="flex items-center gap-4 pb-2">
                 <h3 className="font-bold text-lg text-white whitespace-nowrap">Question Packs</h3>
                 <div className="w-full h-px bg-white/20"></div>
                 <button
                    onClick={() => setView({ name: 'wheelEditor' })}
                    className="flex items-center gap-2 bg-violet-600/50 text-white py-2 px-4 rounded-full shadow-lg hover:bg-violet-600/80 transition-colors focus:outline-none text-sm whitespace-nowrap"
                    >
                    <PlusIcon className="w-5 h-5"/> New
                </button>
             </div>
             <div className="flex gap-3 overflow-x-auto p-2 -mx-2">
                {allWheels.map(wheel => (
                    <button 
                        key={wheel.id}
                        onClick={() => setActiveWheelId(wheel.id)}
                        className={`py-3 px-5 rounded-lg whitespace-nowrap transition-colors text-left text-sm
                        ${activeWheel.id === wheel.id 
                            ? 'bg-violet-600 text-white font-bold shadow-lg' 
                            : 'glassmorphic text-gray-200 hover:bg-slate-700/60'}`}
                    >
                        {wheel.id === 'all-questions-virtual-wheel' && <StarIcon className="w-4 h-4 inline-block mr-2 mb-0.5" />}
                        {wheel.title}
                        <span className="ml-2 opacity-70">({wheel.questionIds.length})</span>
                    </button>
                ))}
             </div>
        </footer>

        {selectedQuestion && (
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

        <div className="fixed bottom-24 right-6">
            <button
            onClick={() => setEditingQuestion({ text: '' })}
            className="bg-violet-600 text-white rounded-full p-4 shadow-lg hover:bg-violet-500 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 focus:ring-offset-gray-900"
            aria-label="Add New Question"
            >
            <PlusIcon className="w-8 h-8"/>
            </button>
        </div>
    </div>
  );
};

export default MainScreen;