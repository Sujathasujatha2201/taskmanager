/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Task, Priority } from '../types';
import { ClipboardList, Calendar, Flag, AlignLeft, AlertCircle, ArrowLeft, Heart, Sparkles, Wand2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const RECOMMENDATION_POOL = [
  { title: "Study Data Structures", description: "Revise complexity bounds, trees, and hash-tables.", category: "Engineering" },
  { title: "Practice Coding Solutions", description: "Implement 3 high-priority algorithmic challenges.", category: "Engineering" },
  { title: "Revise Preparation Notes", description: "Audit crucial system feedback, specs, and concept blueprints.", category: "Learning" },
  { title: "Optimize Database Queries", description: "Benchmark slow-performing join operations and verify indexes.", category: "Engineering" },
  { title: "Plan Sprint Deliverables", description: "Draft priority milestones, checklists, and deadline allocations.", category: "Management" },
  { title: "Refactor Authentication Logic", description: "Update token headers, security checks, and error responses.", category: "Engineering" },
  { title: "Design High-Fidelity Mockups", description: "Build layouts focusing on modern typography and responsive margins.", category: "Design" },
  { title: "Review Pull Request changes", description: "Cross-check coding standards and rule validations.", category: "Engineering" },
  { title: "Conduct System Design dry-run", description: "Map out high-level caching, load balancers, and partition nodes.", category: "Learning" },
  { title: "Perform Security Audit checks", description: "Audit dependency tree and verify secure environment variables.", category: "Engineering" },
  { title: "Meditate & Mindful Breathing", description: "Conduct a 15-minute sound loop breathing exercise to optimize focus.", category: "Wellness" },
  { title: "De-clutter Workspace Assets", description: "Organize directory maps and clear outdated build folders.", category: "Organizing" },
];

interface TaskFormViewProps {
  taskToEdit: Task | null; // If null, we are adding. If object, we are editing.
  onSave: (title: string, description: string, dueDate: string, priority: Priority, category?: string, duration?: number, startTime?: string) => void;
  onCancel: () => void;
  categories: string[];
  onAddCategory: (newCat: string) => void;
}

export default function TaskFormView({ 
  taskToEdit, 
  onSave, 
  onCancel,
  categories,
  onAddCategory
}: TaskFormViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState('');
  const [duration, setDuration] = useState<number>(60);
  const [startTime, setStartTime] = useState<string>('');
  const [isCreatingCustomCategory, setIsCreatingCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Refined AI suggestions panel state
  const [suggestions, setSuggestions] = useState<typeof RECOMMENDATION_POOL>([]);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);

  // Load prefilled information on render / change
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setDueDate(taskToEdit.dueDate);
      setPriority(taskToEdit.priority);
      setCategory(taskToEdit.category || '');
      setDuration(taskToEdit.duration || 60);
      setStartTime(taskToEdit.startTime || '');
    } else {
      // Default due-date: tomorrow for convenience
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDueDate(tomorrow.toISOString().split('T')[0]);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('');
      setDuration(60);
      setStartTime('');
    }
    setValidationError(null);
    setIsCreatingCustomCategory(false);
    setCustomCategoryName('');
    // Pick 3 random initial suggestions so we have some ready to show if they click suggest
    handleRefreshSuggestions();
  }, [taskToEdit]);

  const handleRefreshSuggestions = () => {
    const shuffled = [...RECOMMENDATION_POOL].sort(() => 0.5 - Math.random());
    setSuggestions(shuffled.slice(0, 3));
  };

  const handleTriggerAISuggest = () => {
    handleRefreshSuggestions();
    setSuggestionsVisible(true);
  };

  const handleSelectSuggestion = (item: typeof RECOMMENDATION_POOL[0]) => {
    setTitle(item.title);
    setDescription(item.description);
    // Auto map to relevant category if user doesn't have custom loaded
    if (item.category) {
      const match = categories.find(c => c.toLowerCase() === item.category.toLowerCase());
      if (match) {
        setCategory(match);
      } else {
        // If not found in user categories list, suggest to assign appropriate generic category
        const genMatch = categories.find(c => ['engineering', 'work', 'study', 'development', 'personal'].includes(c.toLowerCase()));
        if (genMatch) setCategory(genMatch);
      }
    }
    setSuggestionsVisible(false);
  };

  const handleCreateCustomCategorySubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    const cleanName = customCategoryName.trim();
    if (!cleanName) {
      setValidationError('Please type a valid category name.');
      return;
    }
    if (categories.some(c => c.toLowerCase() === cleanName.toLowerCase())) {
      // already exists, just locate and select it
      const existing = categories.find(c => c.toLowerCase() === cleanName.toLowerCase()) || cleanName;
      setCategory(existing);
      setIsCreatingCustomCategory(false);
      setCustomCategoryName('');
      return;
    }
    onAddCategory(cleanName);
    setCategory(cleanName);
    setIsCreatingCustomCategory(false);
    setCustomCategoryName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Form inputs checks
    if (!title.trim()) {
      setValidationError('Please give your task a title.');
      return;
    }
    if (title.trim().length < 3) {
      setValidationError('The task title should contain at least 3 characters.');
      return;
    }
    if (!dueDate) {
      setValidationError('A set calendar due date is required.');
      return;
    }

    onSave(title.trim(), description.trim(), dueDate, priority, category || undefined, duration, startTime || undefined);
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-905/70 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center z-100 p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="max-w-2xl w-full relative z-110">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 35 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
          className="glass-card shadow-2xl rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          {/* Form header */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 px-6 py-5.5 text-white flex items-center justify-between border-b border-indigo-950/40">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#a5b4fc]">
                {taskToEdit ? 'Actions Engine • ID Pre-filled' : 'Workspace Setup Stage'}
              </span>
              <h1 className="text-lg font-extrabold font-sans tracking-tight mt-0.5">
                {taskToEdit ? 'Update Task Parameters' : 'Formulate New Project Goal'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-white/10 text-[#a5b4fc] rounded-xl border border-white/10 hidden sm:block">
                <ClipboardList className="w-4 h-4 stroke-[2]" />
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                title="Dismiss modal window"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
          {/* Validation Alert */}
          {validationError && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-2xl bg-rose-50 border border-rose-100 p-4 flex gap-3 text-rose-800 text-xs font-semibold leading-relaxed"
            >
              <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 animate-bounce" />
              <div className="flex-1">{validationError}</div>
            </motion.div>
          )}

          {/* Task Title */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Task Title
              </label>
              <button
                type="button"
                onClick={handleTriggerAISuggest}
                className="group inline-flex items-center gap-1.5 text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold uppercase tracking-wider hover:text-indigo-500 cursor-pointer select-none transition-all duration-150 py-1 px-2.5 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100/10 hover:shadow-2xs active:scale-95"
              >
                <Sparkles className="w-3 h-3 text-indigo-500 group-hover:scale-110 transition-transform" />
                <span>Suggest Task</span>
              </button>
            </div>
            <div className="relative rounded-md shadow-3xs">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <ClipboardList className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Conduct peer review session"
                className="block w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
              />
            </div>

            {/* AI Suggestions Container */}
            <AnimatePresence>
              {suggestionsVisible && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="pt-2.5 pb-3 px-3.5 bg-gradient-to-tr from-indigo-50/20 to-purple-50/10 dark:from-indigo-950/5 dark:to-purple-950/5 rounded-2xl border border-indigo-100/30 dark:border-slate-800/40 space-y-2 mt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                        <Wand2 className="w-2.5 h-2.5 animate-pulse" />
                        Recommended AI Task Blueprints
                      </span>
                      <button
                        type="button"
                        onClick={handleRefreshSuggestions}
                        className="text-[9px] text-slate-500 dark:text-slate-400 hover:text-indigo-500 font-bold uppercase tracking-wider transition-colors"
                      >
                        🔄 Re-roll ideas
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      {suggestions.map((item) => (
                        <motion.button
                          key={item.title}
                          type="button"
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelectSuggestion(item)}
                          className="text-left flex-1 p-2.5 bg-white dark:bg-slate-900/60 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 border border-slate-200/50 dark:border-slate-805/50 hover:border-indigo-300 dark:hover:border-indigo-800/50 rounded-xl transition-all duration-150 cursor-pointer group"
                        >
                          <div className="flex justify-between items-start gap-1">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                              {item.title}
                            </span>
                            <span className="text-[8px] font-bold font-mono tracking-wide uppercase px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 scale-[0.9] origin-right shrink-0">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 line-clamp-1 font-sans font-medium">
                            {item.description}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
              Task Description
            </label>
            <div className="relative rounded-md shadow-3xs">
              <div className="absolute top-3.5 left-3.5 pointer-events-none text-slate-400">
                <AlignLeft className="w-4 h-4" />
              </div>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="List out specific deliverables, sub-items, and reference materials here..."
                className="block w-full pl-10 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Due Date */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Due Date
              </label>
              <div className="relative rounded-md shadow-3xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            {/* Priority Selection */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Priority Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                  const activeColorStyles = {
                    high: 'border-rose-600 bg-rose-600 text-white font-black shadow-sm',
                    medium: 'border-amber-600 bg-amber-600 text-white font-black shadow-sm',
                    low: 'border-emerald-600 bg-emerald-600 text-white font-black shadow-sm'
                  };
                  const inactiveColorStyles = {
                    high: 'border-rose-200 dark:border-slate-700 bg-rose-50/50 dark:bg-rose-950/15 text-rose-800 dark:text-rose-300 hover:bg-rose-100/60 dark:hover:bg-rose-950/30',
                    medium: 'border-amber-200 dark:border-slate-700 bg-amber-50/50 dark:bg-amber-950/15 text-amber-805 dark:text-amber-300 hover:bg-amber-100/60 dark:hover:bg-amber-950/30',
                    low: 'border-emerald-200 dark:border-slate-700 bg-emerald-50/50 dark:bg-emerald-950/15 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-950/30'
                  };
                  const activeStyle = priority === p 
                    ? activeColorStyles[p] 
                    : inactiveColorStyles[p];

                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2.5 px-3 text-center rounded-xl text-xs font-bold border uppercase tracking-wider transition-all duration-150 focus:outline-hidden cursor-pointer hover:scale-[1.03] active:scale-[0.97] ${activeStyle}`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* New smart duration and manual start time fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-slate-100/40 dark:border-slate-800/40">
            {/* Estimated Duration */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Estimated Duration
              </label>
              <div className="relative rounded-md shadow-3xs">
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="block w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 cursor-pointer"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>1 Hour</option>
                  <option value={90}>1.5 Hours</option>
                  <option value={120}>2 Hours</option>
                  <option value={180}>3 Hours</option>
                </select>
              </div>
            </div>

            {/* Scheduled Start Time */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Manual Start Time (Optional)
              </label>
              <div className="relative rounded-md shadow-3xs">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="block w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>
          </div>

          {/* Category Selection */}
          <div className="space-y-1.5 pt-3 border-t border-slate-100/40 dark:border-slate-800/40">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Task Category (Optional)
              </label>
              <button
                type="button"
                onClick={() => setIsCreatingCustomCategory(!isCreatingCustomCategory)}
                className="text-[10px] text-indigo-650 dark:text-indigo-400 font-extrabold uppercase tracking-wider hover:underline flex items-center gap-1 cursor-pointer transition-colors"
              >
                {isCreatingCustomCategory ? 'Select Existing Category' : '➕ Create New Category'}
              </button>
            </div>

            {!isCreatingCustomCategory ? (
              <div className="relative rounded-md shadow-3xs">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    No Category Assigned
                  </option>
                  {categories.map((cat) => (
                    <option 
                      key={cat} 
                      value={cat} 
                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-2"
              >
                <div className="relative rounded-md shadow-3xs flex-1">
                  <input
                    type="text"
                    value={customCategoryName}
                    onChange={(e) => setCustomCategoryName(e.target.value)}
                    placeholder="e.g. Health & Fitness, Finance"
                    className="block w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCreateCustomCategorySubmit}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer shadow-md hover:translate-y-[-1px] select-none"
                >
                  Add Selection
                </button>
              </motion.div>
            )}
          </div>

          {/* Buttons footer */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100/60 dark:border-slate-800/40">
            <button
              type="button"
              onClick={onCancel}
              className="py-3 px-5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-150 active:scale-[0.98] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-3 px-7 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md shadow-indigo-100 glow-indigo transition-all duration-150 cursor-pointer"
            >
              {taskToEdit ? 'Update Task parameters' : 'Save Task parameters'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  </div>
);
}
