
import React, { useState } from 'react';
import { BookOpen, CheckCircle, ChevronRight, BrainCircuit, Info, AlertTriangle, Sparkles } from 'lucide-react';
import { LESSONS } from '../constants';
import { Lesson } from '../types';
import { getAIExplanation } from '../services/geminiService';

interface EducationProps {
  onComplete: (id: string) => void;
  completed: string[];
}

const Education: React.FC<EducationProps> = ({ onComplete, completed }) => {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const handleLessonSelect = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setAiInsight(null);
  };

  const handleAiAsk = async () => {
    if (!selectedLesson) return;
    setAiLoading(true);
    const result = await getAIExplanation(selectedLesson.title);
    // Fix: Access result.text instead of passing the whole result object
    setAiInsight(result.text);
    setAiLoading(false);
  };

  const handleAnswerSelect = (index: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = index;
    setAnswers(newAnswers);

    if (currentQuestionIndex < (selectedLesson?.quiz.questions.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setQuizFinished(true);
      const correctCount = newAnswers.filter((a, i) => a === selectedLesson?.quiz.questions[i].correctAnswer).length;
      if (correctCount === selectedLesson?.quiz.questions.length) {
        onComplete(selectedLesson?.id || '');
      }
    }
  };

  if (selectedLesson) {
    const questions = selectedLesson.quiz.questions;
    const currentQuestion = questions[currentQuestionIndex];

    return (
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => setSelectedLesson(null)}
          className="mb-6 flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Back to Academy
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
          <div className="p-8 md:p-12">
            <div className="flex items-center justify-between mb-8">
              <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full uppercase tracking-widest">
                {selectedLesson.difficulty}
              </span>
              <div className="flex items-center gap-2 text-emerald-500">
                {completed.includes(selectedLesson.id) && <CheckCircle className="w-5 h-5" />}
              </div>
            </div>

            <h2 className="text-3xl font-extrabold mb-6 leading-tight">{selectedLesson.title}</h2>
            
            {!quizStarted ? (
              <div className="space-y-8">
                <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                  {selectedLesson.content}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    onClick={() => setQuizStarted(true)}
                    className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
                  >
                    <BrainCircuit className="w-5 h-5" />
                    Start Module Quiz
                  </button>
                  <button 
                    onClick={handleAiAsk}
                    disabled={aiLoading}
                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-5 h-5 text-indigo-500" />
                    {aiLoading ? 'AI Thinking...' : 'Explain with AI'}
                  </button>
                </div>

                {aiInsight && (
                  <div className="p-6 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
                     <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-3">
                       <Sparkles className="w-4 h-4" />
                       <span className="text-sm font-bold uppercase tracking-wider">AI Mentor Insights</span>
                     </div>
                     <p className="text-slate-700 dark:text-slate-300 italic leading-relaxed">{aiInsight}</p>
                  </div>
                )}
              </div>
            ) : quizFinished ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Quiz Completed!</h3>
                <p className="text-slate-500 mb-8">
                  {answers.filter((a, i) => a === questions[i].correctAnswer).length} of {questions.length} correct.
                </p>
                <button 
                  onClick={() => setSelectedLesson(null)}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all"
                >
                  Return to Academy
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex items-center justify-between mb-2">
                   <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Question {currentQuestionIndex + 1} of {questions.length}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                   <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }} />
                </div>
                <h3 className="text-xl font-bold leading-relaxed">{currentQuestion.text}</h3>
                <div className="grid gap-3">
                  {currentQuestion.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAnswerSelect(idx)}
                      className="w-full p-5 text-left bg-slate-50 dark:bg-slate-800 border-2 border-transparent hover:border-indigo-500 hover:bg-white dark:hover:bg-slate-700 rounded-2xl font-medium transition-all"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Trading Academy</h2>
          <p className="text-slate-500">Master the markets through structured progressive modules.</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
           <Info className="w-4 h-4 text-indigo-500" />
           <span className="text-sm font-medium">Earn virtual rewards for completion</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LESSONS.map((lesson) => (
          <div 
            key={lesson.id}
            onClick={() => handleLessonSelect(lesson)}
            className="group relative bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
          >
            {completed.includes(lesson.id) && (
              <div className="absolute top-0 right-0 p-4">
                <CheckCircle className="w-6 h-6 text-emerald-500" />
              </div>
            )}
            
            <div className="flex flex-col h-full">
              <span className={`w-fit px-2 py-0.5 rounded text-[10px] font-bold mb-4 uppercase tracking-wider ${
                lesson.difficulty === 'Beginner' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                lesson.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
              }`}>
                {lesson.difficulty}
              </span>
              <h3 className="text-xl font-bold mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{lesson.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-8 leading-relaxed">
                {lesson.content}
              </p>
              
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <BookOpen className="w-4 h-4" />
                  5 Min Read
                </div>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Education;
