/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { Calendar, AlertCircle, Edit2, Trash2, CheckCircle2, Circle, GripVertical, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface TaskCardProps {
  key?: string;
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleStatus: (task: Task) => void;
  onSaveInlineTitle?: (task: Task, newTitle: string) => void;
  onViewDetails?: (task: Task) => void;
}

export default function TaskCard({ 
  task, 
  onEdit, 
  onDelete, 
  onToggleStatus,
  onSaveInlineTitle,
  onViewDetails
}: TaskCardProps) {
  const [isCompleting, setIsCompleting] = useState(false);
  const [showRipple, setShowRipple] = useState(false);
  
  // Inline title editing states
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [localTitle, setLocalTitle] = useState(task.title);

  // Sync title changes
  useEffect(() => {
    setLocalTitle(task.title);
  }, [task.title]);

  const handleTitleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = localTitle.trim();
    if (cleaned && cleaned !== task.title) {
      if (onSaveInlineTitle) {
        onSaveInlineTitle(task, cleaned);
      }
    } else {
      setLocalTitle(task.title);
    }
    setIsEditingTitle(false);
  };

  // Format due date elegantly
  const formatDueDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Get local date strings (YYYY-MM-DD) to compare cleanly
  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTomorrowStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getAlertStatusState = () => {
    if (task.status === 'completed') return null;
    const today = getTodayStr();
    const tomorrow = getTomorrowStr();
    
    if (task.dueDate === today) {
      return { 
        label: 'Due Today', 
        color: 'bg-amber-500/10 text-amber-500 border-amber-500/20 dark:bg-amber-950/40 dark:text-amber-350 dark:border-amber-900/40' 
      };
    } else if (task.dueDate === tomorrow) {
      return { 
        label: 'Due Tomorrow', 
        color: 'bg-sky-500/10 text-sky-500 border-sky-500/20 dark:bg-sky-950/40 dark:text-sky-350 dark:border-sky-900/40' 
      };
    } else if (task.dueDate < today) {
      return { 
        label: 'Overdue', 
        color: 'bg-rose-500/10 text-rose-500 border-rose-500/20 dark:bg-rose-955/50 dark:text-rose-350 dark:border-rose-900/40' 
      };
    }
    return null;
  };

  const alertBadge = getAlertStatusState();

  // Determine if a task is overdue (if pending and due date is in the past)
  const isOverdue = () => {
    if (task.status === 'completed') return false;
    const today = getTodayStr();
    return task.dueDate < today;
  };

  // Modern styled colors for priority badges (High = Red, Medium = Orange, Low = Green)
  const priorityStyles = {
    high: {
      badge: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]',
      accentLine: 'bg-gradient-to-b from-rose-500 to-pink-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]',
    },
    medium: {
      badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
      accentLine: 'bg-gradient-to-b from-amber-500 to-orange-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]',
    },
    low: {
      badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]',
      accentLine: 'bg-gradient-to-b from-emerald-500 to-teal-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]',
    }
  };

  const currentPriority = priorityStyles[task.priority] || priorityStyles.low;

  // Generate priority-specific glowing box-shadow for interactive hover response
  const getDynamicHoverGlow = () => {
    if (task.status === 'completed') {
      return "0 20px 40px -10px rgba(99, 102, 241, 0.15), 0 0 1px 1px rgba(99, 102, 241, 0.1) inset";
    }
    if (task.priority === 'high') {
      return "0 20px 40px -10px rgba(244, 63, 94, 0.22), 0 0 2px 1px rgba(244, 63, 94, 0.15) inset";
    }
    if (task.priority === 'medium') {
      return "0 20px 40px -10px rgba(245, 158, 11, 0.20), 0 0 2px 1px rgba(245, 158, 11, 0.15) inset";
    }
    return "0 20px 40px -10px rgba(16, 185, 129, 0.20), 0 0 2px 1px rgba(16, 185, 129, 0.15) inset";
  };

  // Play Web Audio frequency check tune locally (respects option state in localStorage)
  const playCompletionSound = () => {
    const soundEnabled = localStorage.getItem('task_manager_sound') !== 'disabled';
    if (!soundEnabled) return;
    
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = ctx.currentTime;
      
      // Sweet G5 / C6 chord synthetics
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(1046.50, now + 0.16); // C6
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(now + 0.35);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(392.00, now); // G4
      osc2.frequency.exponentialRampToValueAtTime(659.25, now + 0.18); // E5
      gain2.gain.setValueAtTime(0.06, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(now + 0.48);
    } catch (e) {
      console.warn("Audio Context check failure:", e);
    }
  };

  // Handle premium multi-phase checklist feedback
  const handleToggle = () => {
    if (task.status === 'pending') {
      setIsCompleting(true);
      setShowRipple(true);

      // Trigger Confetti explosion
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#a855f7', '#6366f1', '#3b82f6', '#ec4899', '#10b981']
      });

      // Play chime
      playCompletionSound();

      // Trigger standard toggle state change with a delay matching UI ripple
      setTimeout(() => {
        onToggleStatus(task);
        setIsCompleting(false);
        setShowRipple(false);
      }, 450);
    } else {
      // Direct return to pending status
      onToggleStatus(task);
    }
  };

  const isCompletedThemeState = task.status === 'completed' || isCompleting;

  return (
    <motion.div 
      layout
      draggable={!isEditingTitle}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (
          target.closest('button') || 
          target.closest('input') || 
          target.closest('select') || 
          target.closest('textarea') ||
          target.closest('.prevent-expand')
        ) {
          return;
        }
        if (onViewDetails) {
          onViewDetails(task);
        }
      }}
      initial={{ opacity: 0, y: 15 }}
      animate={{ 
        opacity: isCompletedThemeState ? 0.70 : 1.0, 
        y: 0,
        scale: 1 
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ 
        y: -6, 
        scale: 1.015,
        boxShadow: getDynamicHoverGlow()
      }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className={`group relative glass-card rounded-[20px] border overflow-hidden p-6 transition-all duration-300 cursor-pointer ${
        isCompletedThemeState 
          ? 'border-indigo-500/20 bg-emerald-500/10 dark:bg-indigo-950/20' 
          : isOverdue() 
            ? 'border-rose-455 dark:border-rose-500/40 bg-rose-500/5' 
            : 'border-slate-200 dark:border-slate-805 hover:border-indigo-500/40 dark:hover:border-indigo-500/40'
      }`}
    >
      {/* Decorative radial ripple spreads across card during completion */}
      <AnimatePresence>
        {showRipple && (
          <motion.div
            initial={{ scale: 0, opacity: 0.85 }}
            animate={{ scale: 3.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-tr from-indigo-500/40 to-purple-500/20 rounded-full pointer-events-none mix-blend-screen"
          />
        )}
      </AnimatePresence>

      {/* Grip Handle for visual drag cues */}
      <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-65 transition-opacity cursor-grab text-slate-400 dark:text-slate-655 pointer-events-none hidden sm:block">
        <GripVertical className="w-3.5 h-3.5" />
      </div>

      {/* Accent Colored Left Stripe with double glowing lines */}
      <div className={`absolute top-0 left-0 w-1.5 h-full ${currentPriority.accentLine} rounded-l-full`} />

      <div className="flex flex-col h-full justify-between gap-4">
        
        {/* Top Segment: Toggle Checklist Box and Title Detail */}
        <div className="flex items-start gap-3.5">
          <motion.button 
            type="button"
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              handleToggle();
            }}
            className="mt-1 flex-shrink-0 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 focus:outline-hidden transition-all duration-150 cursor-pointer"
            title={task.status === 'completed' ? 'Mark Task as Pending' : 'Mark Task as Completed'}
          >
            {isCompletedThemeState ? (
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: [0.5, 1.25, 1.0] }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <CheckCircle2 className="w-5.5 h-5.5 text-indigo-500 fill-indigo-500/20 dark:text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
              </motion.div>
            ) : (
              <Circle className="w-5.5 h-5.5 text-slate-350 dark:text-slate-600 group-hover:text-indigo-400 dark:group-hover:text-indigo-400 stroke-[1.8] transition-colors" />
            )}
          </motion.button>
          
          <div className="min-w-0 flex-1 relative">
            {isEditingTitle ? (
              <form onSubmit={handleTitleSubmit} className="prevent-expand flex items-center gap-1">
                <input
                  type="text"
                  autoFocus
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  onBlur={() => handleTitleSubmit()}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setLocalTitle(task.title);
                      setIsEditingTitle(false);
                    }
                  }}
                  className="px-2 py-1 w-full bg-slate-50 dark:bg-slate-900 border border-indigo-400 dark:border-indigo-900/50 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="submit"
                  className="p-1 px-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-550 transition-colors cursor-pointer text-[10px] font-mono font-bold"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <h3 
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setIsEditingTitle(true);
                }}
                className={`font-sans font-bold text-slate-900 dark:text-white text-base leading-snug tracking-tight truncate transition-all relative inline-block group-hover:text-indigo-800 dark:group-hover:text-indigo-400 ${
                  isCompletedThemeState ? 'text-slate-400 dark:text-slate-500 font-normal line-through' : ''
                }`}
                title="Double click to edit title inline!"
              >
                {task.title}
                {/* Dynamic Strike-Through animation */}
                {isCompletedThemeState && (
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="absolute left-0 top-[52%] h-[1.8px] bg-slate-400 dark:bg-slate-500 rounded-full"
                  />
                )}
              </h3>
            )}
            <p className={`text-slate-500 dark:text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed transition-all ${isCompletedThemeState ? 'text-slate-400 dark:text-slate-500' : ''}`}>
              {task.description || <span className="italic text-slate-400 dark:text-slate-500">No description provided.</span>}
            </p>
          </div>
        </div>

        {/* Middle Segment: Metadata indicators & Badges */}
        <div className="space-y-3 pt-3.5 border-t border-slate-100/65 dark:border-slate-800/50">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-transparent pb-0.5">
            
            {/* Status & Priority tags side-by-side */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${currentPriority.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${currentPriority.dot}`} />
                {task.priority}
              </span>

              {task.category && (
                <span className="inline-flex items-center px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-indigo-50/70 border border-indigo-150/20 text-[#6366f1] dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/30">
                  {task.category}
                </span>
              )}

              {alertBadge && (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.35)] ${alertBadge.color}`}>
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{alertBadge.label}</span>
                </span>
              )}

              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggle();
                }}
                className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border cursor-pointer select-none transition-all duration-200 hover:scale-[1.03] ${
                  isCompletedThemeState
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-emerald-500/20 shadow-md shadow-emerald-500/20'
                    : isOverdue()
                      ? 'bg-rose-600 text-white border-rose-600 font-extrabold shadow-md shadow-rose-500/20 animate-pulse'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-650 dark:hover:text-indigo-400 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {task.status === 'completed' ? 'Completed' : isOverdue() ? 'Overdue' : 'Pending'}
              </span>
            </div>

            {/* Target Date with Clock/Calendar layout */}
            <div className={`flex items-center gap-1 text-[11px] font-semibold transition-colors ${isOverdue() ? 'text-rose-500 dark:text-rose-450 font-extrabold animate-pulse' : 'text-slate-500 dark:text-slate-400'}`}>
              <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>{formatDueDate(task.dueDate)}</span>
            </div>

          </div>
        </div>

        {/* Lower Action bar button triggers */}
        <div className="flex justify-end gap-1 pb-1 pt-1 border-t border-slate-100/10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all duration-150 cursor-pointer hover:translate-y-[-1px]"
            title="Edit Task Details"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-550 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all duration-150 cursor-pointer hover:translate-y-[-1px]"
            title="Delete Task Permanently"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>

      </div>
    </motion.div>
  );
}
