import React, { useMemo } from 'react';
import { Wheel, View } from '../types';
import { BookOpenIcon, PlusIcon, StarIcon } from './icons';

interface DashboardProps {
  wheels: Wheel[];
  setView: (view: View) => void;
  setEditingQuestion: (q: { id?: string; text: string }) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ wheels, setView, setEditingQuestion }) => {
  const hasCustomWheels = useMemo(() => wheels.some(w => w.id !== 'all-questions-virtual-wheel'), [wheels]);

  return (
    <div className="p-4 sm:p-6 min-h-screen flex flex-col">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">The Overnight Question Wheel</h1>
        <button
          onClick={() => setView({ name: 'questionBank' })}
          className="p-3 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors"
          aria-label="Open Question Bank"
        >
          <BookOpenIcon />
        </button>
      </header>
      
      <main className="flex-grow">
        {!hasCustomWheels ? (
          <div className="text-center text-gray-300 my-16 p-6 glassmorphic rounded-lg">
            <h2 className="text-2xl font-bold text-white mb-4">Welcome!</h2>
            <p className="max-w-prose mx-auto mb-2">This is your space for deep thinking. Here's how to get started:</p>
            <ol className="text-left max-w-md mx-auto list-decimal list-inside space-y-2">
                <li>Press the <PlusIcon className="inline w-5 h-5 mx-1" /> button to add your first thought-provoking question.</li>
                <li>Spin the "All Questions" wheel below to get a random prompt.</li>
                <li>Click "New Wheel" to create categorized wheels for topics like 'Work' or 'Personal Growth'.</li>
            </ol>
          </div>
        ) : null}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wheels.map((wheel) => {
            const isAllQuestionsWheel = wheel.id === 'all-questions-virtual-wheel';
            return (
              <div
                key={wheel.id}
                onClick={() => setView({ name: 'spinningWheel', wheelId: wheel.id })}
                className={`glassmorphic rounded-lg p-6 cursor-pointer hover:bg-slate-700/60 transition-all transform hover:-translate-y-1 relative shadow-lg ${isAllQuestionsWheel ? 'border-2 border-dashed border-violet-400' : 'border border-slate-700'}`}
              >
                {isAllQuestionsWheel && <StarIcon className="absolute top-4 right-4 text-violet-400" />}
                <h2 className="text-xl font-semibold text-white truncate pr-8">{wheel.title}</h2>
                <p className="text-gray-300 mt-2">{wheel.questionIds.length} questions</p>
              </div>
            );
          })}
        </div>
      </main>

      <div className="fixed bottom-6 right-6 flex flex-col items-center gap-4">
         <button
          onClick={() => setEditingQuestion({ text: '' })}
          className="bg-violet-600 text-white rounded-full p-4 shadow-lg hover:bg-violet-500 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 focus:ring-offset-gray-900"
          aria-label="Add New Question"
        >
          <PlusIcon className="w-8 h-8"/>
        </button>
        <button
          onClick={() => setView({ name: 'wheelEditor' })}
          className="glassmorphic text-white py-2 px-4 rounded-full shadow-lg hover:bg-slate-700/80 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-900 text-sm"
        >
          New Wheel
        </button>
      </div>

    </div>
  );
};

export default Dashboard;