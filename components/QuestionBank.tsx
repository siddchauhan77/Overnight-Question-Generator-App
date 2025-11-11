import React, { useState } from 'react';
import { Question, View } from '../types';
import { PlusIcon, EditIcon, TrashIcon, ChevronLeftIcon } from './icons';

interface QuestionBankProps {
  questions: Question[];
  setEditingQuestion: (q: { id?: string; text: string }) => void;
  deleteQuestion: (id: string) => void;
  setView: (view: View) => void;
}

const QuestionBank: React.FC<QuestionBankProps> = ({ questions, setEditingQuestion, deleteQuestion, setView }) => {
  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <header className="flex items-center mb-6">
        <button 
          onClick={() => setView({ name: 'main' })} 
          className="p-2 mr-2 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors"
          aria-label="Back to dashboard"
        >
          <ChevronLeftIcon />
        </button>
        <h1 className="text-2xl font-bold text-white">Question Bank</h1>
      </header>
      
      <div className="space-y-3">
        {questions.map((q) => (
          <div key={q.id} className="glassmorphic rounded-lg p-4 flex justify-between items-center group transition-all hover:bg-slate-700/60">
            <p className="text-gray-200 flex-grow mr-4">{q.text}</p>
            <div className="flex items-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setEditingQuestion(q)} className="text-gray-400 hover:text-violet-400">
                <EditIcon />
              </button>
              <button onClick={() => deleteQuestion(q.id)} className="text-gray-400 hover:text-red-400">
                <TrashIcon />
              </button>
            </div>
          </div>
        ))}
      </div>
      
       <div className="fixed bottom-6 right-6">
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

export default QuestionBank;