import React, { useState, useEffect } from 'react';
import { Wheel, Question, View } from '../types';
import { ChevronLeftIcon, TrashIcon } from './icons';

interface WheelEditorProps {
  questions: Question[];
  existingWheel: Wheel | null;
  saveWheel: (wheel: Omit<Wheel, 'id'> & { id?: string }) => void;
  deleteWheel: (id: string) => void;
  setView: (view: View) => void;
}

const WheelEditor: React.FC<WheelEditorProps> = ({ questions, existingWheel, saveWheel, deleteWheel, setView }) => {
  const [title, setTitle] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());
  const [titleError, setTitleError] = useState<string | null>(null);

  useEffect(() => {
    if (existingWheel) {
      setTitle(existingWheel.title);
      setSelectedQuestionIds(new Set(existingWheel.questionIds));
    }
  }, [existingWheel]);

  const handleToggleQuestion = (id: string) => {
    const newSelection = new Set(selectedQuestionIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedQuestionIds(newSelection);
  };

  const handleSave = () => {
    if (title.trim()) {
      saveWheel({ id: existingWheel?.id, title: title.trim(), questionIds: Array.from(selectedQuestionIds) });
      setView({ name: 'main' });
    } else {
        setTitleError('Please enter a title for the wheel.');
    }
  };

  const handleDelete = () => {
    if(existingWheel && window.confirm(`Are you sure you want to delete the "${existingWheel.title}" wheel?`)) {
        deleteWheel(existingWheel.id);
        setView({ name: 'main' });
    }
  }

  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center">
            <button 
              onClick={() => setView({ name: 'main' })} 
              className="p-2 mr-2 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors"
              aria-label="Back to dashboard"
            >
              <ChevronLeftIcon />
            </button>
            <h1 className="text-2xl font-bold text-white">{existingWheel ? 'Edit Wheel' : 'Create Wheel'}</h1>
        </div>
        {existingWheel && (
            <button onClick={handleDelete} className="text-gray-400 hover:text-red-400 p-2 rounded-full glassmorphic hover:bg-slate-700/60 transition-colors">
                <TrashIcon />
            </button>
        )}
      </header>

      <div className="mb-6">
        <label htmlFor="wheel-title" className="block text-sm font-medium text-gray-300 mb-2">Wheel Title</label>
        <input
          id="wheel-title"
          type="text"
          value={title}
          onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) {
                  setTitleError(null);
              }
          }}
          placeholder="e.g., 'Work' or 'Personal Growth'"
          className={`w-full bg-slate-900/50 border ${titleError ? 'border-red-500' : 'border-white/20'} text-white rounded-md p-3 focus:ring-violet-500 focus:border-violet-500 transition-colors`}
        />
        {titleError && <p className="text-red-400 text-sm mt-2">{titleError}</p>}
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-200 mb-3">Add Questions ({selectedQuestionIds.size})</h2>
        <div className="max-h-96 overflow-y-auto space-y-2 glassmorphic p-3 rounded-md">
          {questions.map((q) => (
            <div key={q.id} onClick={() => handleToggleQuestion(q.id)} className="flex items-center p-3 rounded-md cursor-pointer hover:bg-slate-700/60 transition-colors">
              <div className="w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center mr-3">
                  {selectedQuestionIds.has(q.id) && <div className="w-3 h-3 bg-violet-500 rounded-sm" />}
              </div>
              <span className="text-gray-300 flex-1">{q.text}</span>
            </div>
          ))}
        </div>
      </div>
      
      <button
        onClick={handleSave}
        className="w-full bg-violet-600 text-white font-bold py-3 px-4 rounded-md hover:bg-violet-500 transition-colors"
      >
        Save Wheel
      </button>
    </div>
  );
};

export default WheelEditor;