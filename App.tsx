import React, { useState, useEffect, useMemo } from 'react';
import { Question, Wheel, View } from './types';
import { INITIAL_QUESTIONS } from './constants';
import useLocalStorage from './hooks/useLocalStorage';
import MainScreen from './components/MainScreen';
import BrainstormScreen from './components/BrainstormScreen';
import QuestionBank from './components/QuestionBank';
import WheelEditor from './components/WheelEditor';
import SpinningWheel from './components/SpinningWheel';

const App: React.FC = () => {
  const [questions, setQuestions] = useLocalStorage<Question[]>('questions', []);
  const [wheels, setWheels] = useLocalStorage<Wheel[]>('wheels', []);
  const [lockedQuestionId, setLockedQuestionId] = useLocalStorage<string | null>('lockedQuestionId', null);
  const [brainstorms, setBrainstorms] = useLocalStorage<Record<string, string>>('brainstorms', {});
  const [activeWheelId, setActiveWheelId] = useLocalStorage<string>('activeWheelId', 'all-questions-virtual-wheel');

  const [view, setView] = useState<View>({ name: 'main' });
  const [editingQuestion, setEditingQuestion] = useState<{ id?: string, text: string } | null>(null);
  
  // Effect to initialize questions and wheels on first load.
  useEffect(() => {
    const questionsExist = window.localStorage.getItem('questions');
    if (!questionsExist || JSON.parse(questionsExist).length === 0) {
      const initialQs = INITIAL_QUESTIONS.map(q => ({ ...q, id: crypto.randomUUID() }));
      setQuestions(initialQs);

      const wheelsExist = window.localStorage.getItem('wheels');
      if (!wheelsExist || JSON.parse(wheelsExist).length === 0) {
        const starterWheel: Wheel = {
          id: crypto.randomUUID(),
          title: "Starter Questions",
          questionIds: initialQs.map(q => q.id),
        };
        setWheels([starterWheel]);
      }
    }
  }, []);
  
  // This effect handles the case where the active wheel is deleted.
  useEffect(() => {
    if (activeWheelId !== 'all-questions-virtual-wheel' && !wheels.find(w => w.id === activeWheelId)) {
      setActiveWheelId('all-questions-virtual-wheel');
    }
  }, [wheels, activeWheelId, setActiveWheelId]);

  const saveQuestion = () => {
    if (editingQuestion && editingQuestion.text.trim()) {
      if (editingQuestion.id) {
        setQuestions(qs => qs.map(q => q.id === editingQuestion.id ? { ...q, text: editingQuestion.text.trim() } : q));
      } else {
        setQuestions(qs => [...qs, { id: crypto.randomUUID(), text: editingQuestion.text.trim() }]);
      }
    }
    setEditingQuestion(null);
  };
  
  const deleteQuestion = (id: string) => {
    if (window.confirm("Are you sure you want to delete this question? It will be removed from all wheels.")) {
        setQuestions(qs => qs.filter(q => q.id !== id));
        setWheels(ws => ws.map(w => ({ ...w, questionIds: w.questionIds.filter(qid => qid !== id) })));
    }
  };

  const saveWheel = (wheelData: Omit<Wheel, 'id'> & { id?: string }) => {
    if (wheelData.id) {
      setWheels(ws => ws.map(w => w.id === wheelData.id ? { ...w, ...wheelData } : w));
    } else {
      const newWheelId = crypto.randomUUID();
      setWheels(ws => [...ws, { ...wheelData, id: newWheelId }]);
      setActiveWheelId(newWheelId); // Automatically select the new wheel
    }
  };

  const deleteWheel = (id: string) => {
    setWheels(ws => ws.filter(w => w.id !== id));
  };
  
  const lockInQuestion = (questionId: string) => {
    setLockedQuestionId(questionId);
  };

  const saveBrainstorm = (questionId: string, text: string) => {
    setBrainstorms(prev => ({ ...prev, [questionId]: text }));
    setLockedQuestionId(null);
  };

  const lockedQuestion = lockedQuestionId ? questions.find(q => q.id === lockedQuestionId) : null;
  
  const allQuestionsWheel: Wheel = useMemo(() => ({
    id: 'all-questions-virtual-wheel',
    title: 'All Questions',
    questionIds: questions.map(q => q.id),
  }), [questions]);

  const allWheels = useMemo(() => [allQuestionsWheel, ...wheels], [allQuestionsWheel, wheels]);

  const renderView = () => {
    switch (view.name) {
      case 'questionBank':
        return <QuestionBank questions={questions} setEditingQuestion={setEditingQuestion} deleteQuestion={deleteQuestion} setView={setView} />;
      case 'wheelEditor':
        const existingWheel = view.wheelId ? wheels.find(w => w.id === view.wheelId) : null;
        return <WheelEditor questions={questions} existingWheel={existingWheel || null} saveWheel={saveWheel} deleteWheel={deleteWheel} setView={setView} />;
      // Fix: Add case for 'spinningWheel' view to render the component.
      case 'spinningWheel': {
        const wheelToSpin = allWheels.find(w => w.id === view.wheelId);
        if (!wheelToSpin) {
            setView({ name: 'main' });
            return null;
        }
        return <SpinningWheel wheel={wheelToSpin} questions={questions} lockInQuestion={lockInQuestion} setView={setView} />;
      }
      case 'main':
      default:
        const activeWheel = allWheels.find(w => w.id === activeWheelId) || allQuestionsWheel;

        return <MainScreen 
                    activeWheel={activeWheel}
                    allWheels={allWheels}
                    questions={questions}
                    setActiveWheelId={setActiveWheelId}
                    lockInQuestion={lockInQuestion}
                    setView={setView}
                    setEditingQuestion={setEditingQuestion}
                />;
    }
  };

  if (lockedQuestion) {
    return <BrainstormScreen lockedQuestion={lockedQuestion} saveBrainstorm={saveBrainstorm} />;
  }

  return (
    <div className="text-gray-50 min-h-screen">
      {renderView()}

      {editingQuestion && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="glassmorphic rounded-lg shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingQuestion.id ? 'Edit Question' : 'Add Question'}</h2>
            <textarea
              value={editingQuestion.text}
              onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
              className="w-full bg-slate-900/50 border border-white/20 text-white rounded-md p-3 focus:ring-violet-500 focus:border-violet-500 h-32 resize-none"
              placeholder="What's on your mind?"
              autoFocus
            />
            <div className="flex justify-end mt-4 space-x-3">
              <button onClick={() => setEditingQuestion(null)} className="px-4 py-2 rounded-md text-gray-300 hover:bg-slate-700/60 transition-colors">Cancel</button>
              <button onClick={saveQuestion} className="px-4 py-2 rounded-md bg-violet-600 text-white hover:bg-violet-500 disabled:bg-gray-500 transition-colors" disabled={!editingQuestion.text.trim()}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;