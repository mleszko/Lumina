/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, FormEvent } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Zap, 
  TrendingUp, 
  Calendar, 
  Trash2, 
  Umbrella,
  ThermometerSun,
  LayoutDashboard,
  Battery,
  Wifi,
  Signal,
  Settings,
  PieChart,
  User,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { Task, TaskCategory } from './types.ts';
import { analyzeTaskWithAI, generateInsights } from './services/aiService.ts';

// --- Sub-components ---

const MobileStatus = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center justify-between px-8 py-3 text-[12px] font-semibold text-slate-100 select-none">
      <div className="flex-1">{format(time, 'HH:mm')}</div>
      <div className="flex items-center gap-1.5 flex-1 justify-center">
        <div className="w-4 h-4 bg-slate-100 rounded-full scale-50" />
      </div>
      <div className="flex items-center gap-1.5 flex-1 justify-end">
        <Signal className="w-3.5 h-3.5" />
        <Wifi className="w-3.5 h-3.5" />
        <Battery className="w-4 h-4" />
      </div>
    </div>
  );
};

const MobileNav = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => {
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Today' },
    { id: 'calendar', icon: Calendar, label: 'Plan' },
    { id: 'insights', icon: PieChart, label: 'Stats' },
    { id: 'settings', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass backdrop-blur-3xl border-t border-white/10 pb-8 pt-3">
      <div className="max-w-xl mx-auto flex justify-around px-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${
              activeTab === tab.id ? 'text-indigo-400 scale-110' : 'text-slate-600 hover:text-slate-400'
            }`}
          >
            <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'fill-indigo-500/10' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

const ProgressCircle = ({ progress }: { progress: number }) => (
  <div className="relative w-12 h-12">
    <svg className="w-full h-full transform -rotate-90">
      <circle
        cx="24"
        cy="24"
        r="20"
        stroke="currentColor"
        strokeWidth="4"
        fill="transparent"
        className="text-slate-800"
      />
      <motion.circle
        cx="24"
        cy="24"
        r="20"
        stroke="currentColor"
        strokeWidth="4"
        fill="transparent"
        strokeDasharray="125.6"
        initial={{ strokeDashoffset: 125.6 }}
        animate={{ strokeDashoffset: 125.6 - (125.6 * progress) / 100 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-indigo-500"
      />
    </svg>
    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-400">
      {Math.round(progress)}%
    </div>
  </div>
);

const TaskItem: React.FC<{ 
  task: Task; 
  onToggle: (id: string) => void; 
  onDelete: (id: string) => void;
}> = ({ 
  task, 
  onToggle, 
  onDelete 
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`group relative flex flex-col p-4 mb-3 rounded-2xl border transition-all duration-300 ${
        task.completed 
        ? 'bg-white/5 border-white/5 opacity-60' 
        : 'glass-sm hover:bg-white/10 shadow-xl shadow-black/20'
      }`}
    >
      <div className="flex items-start gap-4">
        <button 
          onClick={() => onToggle(task.id)}
          className="mt-1 transition-transform active:scale-90"
        >
          {task.completed ? (
            <CheckCircle2 className="w-6 h-6 text-indigo-500" />
          ) : (
            <Circle className="w-6 h-6 text-slate-600 group-hover:text-indigo-400" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <h3 className={`text-lg font-medium transition-all duration-300 ${
            task.completed ? 'text-slate-500 line-through' : 'text-slate-200'
          }`}>
            {task.title}
          </h3>
          
          <AnimatePresence>
            {!task.completed && task.motivation && (
              <motion.p 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-2 text-sm text-indigo-400 italic font-light leading-relaxed"
              >
                "{task.motivation}"
              </motion.p>
            )}
          </AnimatePresence>
          
          {(task.bestTime || task.weatherWarning) && !task.completed && (
            <div className="mt-3 flex flex-wrap gap-2">
              {task.bestTime && (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs border border-indigo-500/20">
                  <ThermometerSun className="w-3 h-3" />
                  {task.bestTime}
                </div>
              )}
              {task.weatherWarning && (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-amber-500/10 text-amber-300 text-xs border border-amber-500/20">
                  <Umbrella className="w-3 h-3" />
                  {task.weatherWarning}
                </div>
              )}
            </div>
          )}
        </div>

        <button 
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-rose-500 transition-all focus:opacity-100"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('lumina_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [inputValue, setInputValue] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    localStorage.setItem('lumina_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;
  
  const insights = useMemo(() => generateInsights(tasks.filter(t => t.completed)), [tasks]);

  const addTask = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const aiAnalysis = analyzeTaskWithAI(inputValue);
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: inputValue,
      completed: false,
      createdAt: Date.now(),
      category: aiAnalysis.category || 'personal',
      motivation: aiAnalysis.motivation,
      bestTime: aiAnalysis.bestTime,
      weatherWarning: aiAnalysis.weatherWarning
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center sm:p-8 font-sans selection:bg-indigo-500/30">
      {/* Phone Case (Visible on Desktop) */}
      <div className="relative w-full max-w-[430px] sm:h-[850px] sm:rounded-[3rem] sm:border-[8px] border-slate-800 bg-slate-950 shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col">
        {/* Status Bar */}
        <MobileStatus />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto scrollbar-none pb-40">
          <header className="px-8 pt-8 pb-4 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-500 w-11 h-11 flex items-center justify-center rounded-xl shadow-lg shadow-indigo-500/30">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white italic">ZenAI</h1>
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-400 font-bold">Flow Mastery</p>
              </div>
            </div>
            <ProgressCircle progress={progress} />
          </header>

          <main className="px-8 py-4">
            {/* Insights Horizontal Scroll */}
            <section className="mb-10 overflow-x-auto scrollbar-none">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                <h2 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Intelligence</h2>
              </div>
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-indigo-500/10 border border-indigo-500/20 rounded-[2rem] p-6 relative overflow-hidden backdrop-blur-xl"
              >
                <div className="relative z-10">
                  <ul className="space-y-4">
                    {insights.slice(0, 2).map((insight, i) => (
                      <motion.li 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="text-xs text-indigo-100/90 leading-relaxed font-medium"
                      >
                        {insight}
                      </motion.li>
                    ))}
                  </ul>
                </div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/10 blur-3xl rounded-full" />
              </motion.div>
            </section>

            {/* Task List */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Focus Stream</h2>
                <div className="flex items-center gap-2">
                   <button className="p-2 bg-slate-900 border border-slate-800 rounded-full text-slate-500">
                    <Search className="w-3.5 h-3.5" />
                   </button>
                   <button className="p-2 bg-slate-900 border border-slate-800 rounded-full text-slate-500">
                    <Settings className="w-3.5 h-3.5" />
                   </button>
                </div>
              </div>

              <AnimatePresence mode="popLayout" initial={false}>
                {tasks.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-16 text-center"
                  >
                    <div className="w-20 h-20 bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-800/50">
                      <Calendar className="w-8 h-8 text-slate-700" />
                    </div>
                    <p className="text-slate-400 font-medium tracking-tight">Your stream is clear.</p>
                    <p className="text-[10px] uppercase text-slate-600 mt-2 font-bold tracking-widest">Awaiting intent</p>
                  </motion.div>
                ) : (
                  tasks.map(task => (
                    <TaskItem 
                      key={task.id} 
                      task={task} 
                      onToggle={toggleTask} 
                      onDelete={deleteTask} 
                    />
                  ))
                )}
              </AnimatePresence>
            </section>
          </main>
        </div>

        {/* Input & Navigation Dock */}
        <div className="absolute bottom-0 left-0 right-0 z-50">
          {/* Floating Input */}
          <div className="px-6 pb-28">
            <form 
              onSubmit={addTask}
              className={`flex items-center gap-2 p-2 rounded-2xl border glass-sm backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.4)] transition-all duration-500 ${
                isInputFocused ? 'ring-8 ring-indigo-500/10 -translate-y-2 border-indigo-500/50' : 'border-white/10'
              }`}
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                placeholder="What's next?"
                className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-slate-200 placeholder:text-slate-600 font-medium text-sm"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className={`p-3 rounded-xl transition-all duration-300 ${
                  inputValue.trim() 
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/40 hover:scale-105 active:scale-95' 
                  : 'bg-slate-800 text-slate-600'
                }`}
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>
          </div>

          <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />
          
          {/* Home Indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-800 rounded-full opacity-50" />
        </div>

        {/* Background Aura (Frosted Glass Mesh) */}
        <div className="absolute inset-0 pointer-events-none -z-0 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-indigo-600/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-5%] right-[-10%] w-[70%] h-[50%] bg-purple-600/20 rounded-full blur-[100px]" />
        </div>
      </div>
    </div>
  );
}
