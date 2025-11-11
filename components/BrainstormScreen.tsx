import React, { useState } from 'react';
import { Question } from '../types';

interface BrainstormScreenProps {
  lockedQuestion: Question;
  saveBrainstorm: (questionId: string, text: string) => void;
}

const BrainstormScreen: React.FC<BrainstormScreenProps> = ({ lockedQuestion, saveBrainstorm }) => {
  const [text, setText] = useState('');

  const handleFinish = () => {
    saveBrainstorm(lockedQuestion.id, text);
  };
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-white">
      <div className="w-full max-w-3xl flex flex-col h-[90vh]">
        <header className="mb-6 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-white">{lockedQuestion.text}</h1>
            <p className="text-gray-300 mt-2 text-lg">What are your first thoughts?</p>
        </header>
        
        <main className="flex-grow flex flex-col">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Let your thoughts flow freely..."
                className="w-full h-full glassmorphic text-gray-200 rounded-md p-4 text-lg resize-none focus:ring-violet-500 focus:border-violet-500 transition-colors"
                autoFocus
            />
        </main>

        <footer className="mt-6">
            <button
                onClick={handleFinish}
                className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-md hover:bg-green-400 transition-colors focus:outline-none focus:ring-4 focus:ring-green-500/50"
            >
                Save & Finish Session
            </button>
        </footer>
      </div>
    </div>
  );
};

export default BrainstormScreen;