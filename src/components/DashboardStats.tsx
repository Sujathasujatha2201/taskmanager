/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { 
  Layers, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Award, 
  Flame, 
  XCircle, 
  Calendar, 
  Sparkles, 
  Trophy, 
  Lock, 
  Zap, 
  Eye, 
  Check, 
  X,
  ChevronRight,
  TrendingDown,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardStatsProps {
  tasks: Task[];
  streak?: number;
  onToggleStatus?: (task: Task) => void;
}

// Pure Client Count-Up Hook
function useCountUp(target: number, duration: number = 750) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = target;
    if (end <= 0) {
      setCount(0);
      return;
    }
    const stepTime = Math.min(Math.max(Math.floor(duration / end), 15), 80);
    const step = end / (duration / stepTime);

    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target, duration]);

  return count;
}

export default function DashboardStats({ tasks, streak = 0, onToggleStatus }: DashboardStatsProps) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = total - completed;

  // Percentage completion
  const completionRatio = total > 0 ? completed / total : 0;
  const completionPercentage = Math.round(completionRatio * 100);

  // Hook-based counts for premium numbers scrolling
  const animatedTotal = useCountUp(total);
  const animatedPending = useCountUp(pending);
  const animatedCompleted = useCountUp(completed);
  const animatedStreak = useCountUp(streak);
  const animatedPercentage = useCountUp(completionPercentage);

  // Chart States
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly'>('weekly');
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; label: string; value: number } | null>(null);

  // Day Box Click Modal State
  const [selectedDayData, setSelectedDayData] = useState<{
    dayName: string;
    dateLabel: string;
    dateStr: string;
    tasks: Task[];
  } | null>(null);

  // Get Monday of the current week (local time)
  const getMondayVal = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getFormattedDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const mondayDate = getMondayVal();
  const todayStr = getFormattedDate(new Date());

  const weeklyProgress = daysOfWeek.map((dayName, idx) => {
    const currentDay = new Date(mondayDate);
    currentDay.setDate(mondayDate.getDate() + idx);
    const dateStr = getFormattedDate(currentDay);

    // Get all tasks relevant to this day (either created or due on this day)
    const dayTasks = tasks.filter(t => {
      const taskDate = t.createdAt ? t.createdAt.split('T')[0] : t.dueDate;
      return taskDate === dateStr || t.dueDate === dateStr;
    });

    const isCompleted = dayTasks.length > 0 && dayTasks.every(t => t.status === 'completed');
    const hasPartiallyCompleted = dayTasks.length > 0 && dayTasks.some(t => t.status === 'completed');
    const isToday = dateStr === todayStr;
    const isPast = currentDay.getTime() < new Date().setHours(0, 0, 0, 0);

    return {
      dayName,
      dateLabel: `${currentDay.getMonth() + 1}/${currentDay.getDate()}`,
      isCompleted,
      hasPartiallyCompleted,
      isToday,
      isPast,
      dateStr,
      dayTasks
    };
  });

  // Calculate Chart Datapoints
  const getChartData = () => {
    if (chartMode === 'weekly') {
      // Last 7 days including today
      return Array.from({ length: 7 }).map((_, idx) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - idx));
        const dateStr = getFormattedDate(d);
        const count = tasks.filter(t => {
          if (t.status !== 'completed') return false;
          const completedDate = t.createdAt ? t.createdAt.split('T')[0] : t.dueDate;
          return completedDate === dateStr;
        }).length;
        
        return {
          label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
          value: count
        };
      });
    } else {
      // Last 4 weeks distribution (aggregated in blocks of 7 days)
      return Array.from({ length: 4 }).map((_, idx) => {
        const weekNum = idx + 1;
        const startDayOffset = (4 - weekNum) * 7;
        const endDayOffset = (3 - weekNum) * 7;

        const count = tasks.filter(t => {
          if (t.status !== 'completed') return false;
          const completedDateVal = new Date(t.createdAt ? t.createdAt.split('T')[0] : t.dueDate);
          const limitStart = new Date();
          limitStart.setDate(limitStart.getDate() - startDayOffset);
          const limitEnd = new Date();
          limitEnd.setDate(limitEnd.getDate() - endDayOffset);
          
          return completedDateVal >= limitStart && completedDateVal < limitEnd;
        }).length;

        return {
          label: `Week ${weekNum}`,
          value: count
        };
      });
    }
  };

  const chartDataPoints = getChartData();
  const maxChartValue = Math.max(...chartDataPoints.map(d => d.value), 4); // ceiling at 4 for dynamic scale

  // Badge/Achievement Rewards System
  const achievementsList = [
    {
      id: 'founder',
      title: 'Starter Spark',
      desc: 'Formulate at least 1 workspace project checklist item',
      unlocked: total >= 1,
      color: 'from-sky-500 to-indigo-500',
      shadow: 'rgba(56, 189, 248, 0.4)',
      icon: CompassIcon
    },
    {
      id: 'streak3',
      title: 'Consistent Rhythm',
      desc: 'Achieve a fast productivity streak of 3 days or more',
      unlocked: streak >= 3,
      color: 'from-orange-500 to-pink-500',
      shadow: 'rgba(249, 115, 22, 0.4)',
      icon: Zap
    },
    {
      id: 'streak7',
      title: 'Peak Mastery',
      desc: 'Maintain a 7+ days hyper-focus momentum sprint',
      unlocked: streak >= 7,
      color: 'from-purple-500 to-pink-500',
      shadow: 'rgba(168, 85, 247, 0.4)',
      icon: Flame
    },
    {
      id: 'perfect',
      title: 'Zero Backlog',
      desc: 'Complete all workspace active checklists successfully',
      unlocked: completionPercentage === 100 && completed > 0,
      color: 'from-emerald-400 to-teal-500',
      shadow: 'rgba(16, 185, 129, 0.4)',
      icon: Trophy
    }
  ];

  return (
    <div className="space-y-6">
      {/* 4 Stats Grid */}
      <motion.div 
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {/* Total Tasks Card */}
        <motion.div 
          whileHover={{ 
            y: -5, 
            scale: 1.02,
            boxShadow: "0 15px 30px rgba(99, 102, 241, 0.12)"
          }}
          className="glass-card shadow-xs rounded-2xl p-6 flex items-center gap-5 transition-all duration-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-400/50 dark:hover:border-indigo-500/50 cursor-pointer"
        >
          <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-605 dark:text-indigo-400 rounded-2xl shadow-3xs border border-indigo-200/20">
            <Layers className="w-5.5 h-5.5 stroke-[2]" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 font-mono uppercase tracking-wider">Total Tasks</p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">{animatedTotal}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">All logged goals</p>
          </div>
        </motion.div>

        {/* Pending Tasks Card */}
        <motion.div 
          whileHover={{ 
            y: -5, 
            scale: 1.02,
            boxShadow: "0 15px 30px rgba(245, 158, 11, 0.12)"
          }}
          className="glass-card shadow-xs rounded-2xl p-6 flex items-center gap-5 transition-all duration-300 border border-slate-200 dark:border-slate-800 hover:border-amber-400/50 dark:hover:border-amber-500/50 cursor-pointer"
        >
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-2xl shadow-3xs border border-amber-200/20">
            <Clock className="w-5.5 h-5.5 stroke-[2]" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 font-mono uppercase tracking-wider">Pending Tasks</p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">{animatedPending}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Active focus queue</p>
          </div>
        </motion.div>

        {/* Completed Tasks Card */}
        <motion.div 
          whileHover={{ 
            y: -5, 
            scale: 1.02,
            boxShadow: "0 15px 30px rgba(16, 185, 129, 0.12)"
          }}
          className="glass-card shadow-xs rounded-2xl p-6 flex items-center gap-5 transition-all duration-300 border border-slate-200 dark:border-slate-800 hover:border-emerald-400/50 dark:hover:border-emerald-500/50 cursor-pointer"
        >
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl shadow-3xs border border-emerald-200/20">
            <CheckCircle2 className="w-5.5 h-5.5 stroke-[2]" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 font-mono uppercase tracking-wider">Completed Tasks</p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">{animatedCompleted}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Successfully completed</p>
          </div>
        </motion.div>

        {/* Daily Streak Card */}
        <motion.div 
          whileHover={{ 
            y: -5, 
            scale: 1.02,
            boxShadow: "0 15px 30px rgba(245, 158, 11, 0.12)"
          }}
          className="glass-card shadow-xs rounded-2xl p-6 flex items-center gap-5 transition-all duration-300 border border-slate-200 dark:border-slate-800 hover:border-amber-400/50 dark:hover:border-amber-500/50 cursor-pointer"
        >
          <div className="p-3.5 bg-amber-50 dark:bg-amber-955/40 text-amber-500 dark:text-amber-400 rounded-2xl shadow-3xs border border-amber-200/20">
            <Flame className="w-5.5 h-5.5 fill-amber-500 text-amber-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 font-mono uppercase tracking-wider">Daily Streak</p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">🔥 {animatedStreak} Days</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Active momentum spark</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Overview Core Row: Progression Panel & Interactive SVG Performance Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left column: circular progress & summary details */}
        <div className="lg:col-span-4 glass-card border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              <h4 className="text-xs font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Progression Index</h4>
            </div>
            <h3 className="text-lg font-extrabold text-slate-950 dark:text-white tracking-tight leading-snug">
              Workplace Velocity Stage
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
              {completionPercentage === 100 
                ? 'Absolute perfection! Your pending queue is 100% empty — fully completed workload.'
                : completionPercentage >= 50
                  ? 'Consistent rhythm! Over half of index objectives cleared. Keep up the high focus.'
                  : total === 0
                    ? 'Your personal workspace is initialized. Click Create Task to formulate checklists.'
                    : 'Analyze high priority deadlines first to accelerate your overall progression indices.'}
            </p>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-950/40 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex items-center justify-around gap-4 h-full">
            {/* Circular Progress (SVG Donut) */}
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 72 72" className="w-full h-full transform -rotate-90">
                <circle
                  cx="36"
                  cy="36"
                  r="30"
                  fill="transparent"
                  stroke="var(--chart-rail, rgba(15, 23, 42, 0.08))"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="36"
                  cy="36"
                  r="30"
                  fill="transparent"
                  stroke="url(#progress-accent-grad)"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray="188.5"
                  initial={{ strokeDashoffset: 188.5 }}
                  animate={{ strokeDashoffset: 188.5 - (completionRatio * 188.5) }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="progress-accent-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-black text-slate-900 dark:text-indigo-200">
                {animatedPercentage}%
              </span>
            </div>

            <div className="flex flex-col gap-2 text-[11px] font-mono font-bold">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Status Hub</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                <span className="text-slate-800 dark:text-emerald-400 font-extrabold">{animatedCompleted} Cleared</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm" />
                <span className="text-slate-800 dark:text-amber-400 font-extrabold">{animatedPending} Pending</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: premium interactive custom performance chart */}
        <div className="lg:col-span-8 glass-card border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Activity className="w-4.5 h-4.5 text-indigo-500 animate-pulse" />
                <h4 className="text-xs font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Productivity Velocity</h4>
              </div>
              <h3 className="text-base font-extrabold text-slate-955 dark:text-white leading-tight">Tasks Crushed Over Time</h3>
            </div>
            
            {/* Selector Toggles */}
            <div className="bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800 flex gap-1">
              {(['weekly', 'monthly'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setChartMode(mode)}
                  className={`px-3 py-1.5 rounded-lg text-[9.5px] font-black uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                    chartMode === mode
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-3xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Render Vector Bar Chart */}
          <div className="relative h-44 w-full flex items-end justify-between px-2 pt-6 pb-2 select-none">
            {/* Horizontal Grid lines */}
            <div className="absolute inset-x-0 bottom-8 h-px bg-slate-100 dark:bg-slate-800/40" />
            <div className="absolute inset-x-0 top-12 h-px bg-slate-100 dark:bg-slate-800/20" />
            
            {chartDataPoints.map((item, idx) => {
              const heightRatio = item.value / maxChartValue;
              // Smooth spring scaling for columns
              return (
                <div 
                  key={idx}
                  className="flex-1 flex flex-col items-center group relative h-full justify-end cursor-pointer px-1"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setHoveredPoint({
                      x: e.currentTarget.offsetLeft + e.currentTarget.clientWidth / 2,
                      y: 110 - (heightRatio * 110),
                      label: item.label,
                      value: item.value
                    });
                  }}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  {/* Rounded Vector Column bar */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(heightRatio * 110, 6)}px` }}
                    transition={{ type: "spring", stiffness: 120, damping: 15, delay: idx * 0.05 }}
                    className={`w-full max-w-[28px] rounded-t-xl transition-all duration-200 ${
                      item.value > 0
                        ? 'bg-gradient-to-t from-indigo-500/80 to-indigo-500 pointer-events-none drop-shadow-[0_0_8px_rgba(99,102,241,0.25)] group-hover:to-purple-500 group-hover:scale-y-105'
                        : 'bg-slate-100 dark:bg-slate-800 pointer-events-none'
                    }`}
                  />
                  
                  {/* Category Day labels */}
                  <span className="text-[9px] font-mono font-bold text-slate-500 dark:text-slate-400 mt-2 rotate-[-12deg] sm:rotate-0 tracking-tight block max-w-full truncate text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}

            {/* Float Tooltip Overlay on hover */}
            <AnimatePresence>
              {hoveredPoint && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: hoveredPoint.y - 12 }}
                  animate={{ opacity: 1, scale: 1, y: hoveredPoint.y - 25 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  style={{ left: `${hoveredPoint.x}px` }}
                  className="absolute -translate-x-1/2 p-2 bg-slate-900 text-white rounded-xl text-[10px] font-mono leading-none shadow-xl tracking-tight flex items-center gap-1.5 pointer-events-none border border-slate-700 z-30"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold text-slate-300">{hoveredPoint.label}:</span>
                  <span className="font-extrabold text-emerald-400">{hoveredPoint.value} Completed</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Gamified Achievements Milestones */}
      <div className="glass-card border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500 animate-pulse" />
          <h3 className="text-md font-extrabold text-slate-950 dark:text-white tracking-tight">Personal SaaS Milestones</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievementsList.map((item) => {
            const BadgeIcon = item.icon;
            return (
              <motion.div
                key={item.id}
                whileHover={item.unlocked ? { y: -4, scale: 1.02 } : {}}
                className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] ${
                  item.unlocked
                    ? `bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900/60 dark:to-slate-900/10 border-indigo-200/50 dark:border-purple-500/25`
                    : 'bg-slate-100/40 dark:bg-slate-950/30 border-slate-200 dark:border-slate-800/80 saturate-[0.1] opacity-60'
                }`}
                style={item.unlocked ? { boxShadow: `0 8px 24px -10px ${item.shadow}` } : {}}
              >
                <div className="flex justify-between items-start">
                  <div className={`p-2 rounded-xl text-white bg-gradient-to-tr ${item.color} shadow-md`}>
                    <BadgeIcon className="w-4.5 h-4.5" />
                  </div>
                  {item.unlocked ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[8.5px] font-mono font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                      <Check className="w-3 h-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[8.5px] font-mono font-bold uppercase tracking-wider bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-550">
                      <Lock className="w-3 h-3 shrink-0" /> locked
                    </span>
                  )}
                </div>
                
                <div className="mt-3">
                  <p className="text-[11.5px] font-black text-slate-900 dark:text-white leading-tight">{item.title}</p>
                  <p className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-1 font-semibold leading-relaxed line-clamp-2">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Week Progress Calendar Day Boxes */}
      <motion.div 
        className="glass-card-dark text-slate-800 dark:text-white rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden border border-slate-200 dark:border-slate-800"
      >
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-emerald-500 via-indigo-500 to-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
        
        <div className="flex flex-col gap-5 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-450 animate-pulse" />
              <span className="text-xs font-extrabold font-mono tracking-widest text-indigo-700 dark:text-indigo-300 uppercase">This Week Progress (Interactive)</span>
            </div>
            
            <div className="flex gap-4 text-[10px] font-mono font-bold">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                <span className="text-emerald-705 dark:text-emerald-450 uppercase tracking-wider">Perfect</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500/40 shadow-sm" />
                <span className="text-indigo-705 dark:text-indigo-350 uppercase tracking-wider">Partial</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm" />
                <span className="text-rose-705 dark:text-rose-450 uppercase tracking-wider">Missed</span>
              </span>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 dark:text-slate-400 -mt-2 font-mono uppercase tracking-wider font-bold">
            💡 Quicktip: Click on any weekday box below to inspect its scheduled checklists in detail!
          </p>

          <div className="grid grid-cols-7 gap-2 sm:gap-4 font-sans">
            {weeklyProgress.map((day) => {
              const taskCount = day.dayTasks.length;
              const hasCompletedTasks = day.dayTasks.some(t => t.status === 'completed');
              
              let borderStyle = "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/45 text-slate-600 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-slate-705";
              let statusIcon = <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-750" />;
              
              // Resolve visual progress color for each day based on true items count
              if (taskCount > 0) {
                if (day.isCompleted) {
                  borderStyle = "border-emerald-350 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 font-extrabold hover:bg-emerald-100/50";
                  statusIcon = <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
                } else if (hasCompletedTasks) {
                  borderStyle = "border-indigo-300 dark:border-indigo-500/35 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-805 dark:text-indigo-350 font-extrabold hover:bg-indigo-100/40";
                  statusIcon = <CheckCircle2 className="w-5 h-5 text-indigo-400" />;
                } else if (day.isPast) {
                  borderStyle = "border-rose-250 dark:border-rose-500/20 bg-rose-50/40 dark:bg-rose-955/10 text-rose-750 dark:text-rose-350 hover:bg-rose-100/25";
                  statusIcon = <XCircle className="w-5 h-5 text-rose-500" />;
                }
              } else if (day.isToday) {
                borderStyle = "border-indigo-400 dark:border-indigo-500/50 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-705 dark:text-indigo-300 animate-pulse";
                statusIcon = (
                  <div className="relative flex h-5 w-5 items-center justify-center">
                     <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-indigo-400 opacity-75"></span>
                     <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                  </div>
                );
              }

              return (
                <motion.div 
                  key={day.dayName}
                  whileHover={{ y: -5, scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  onClick={() => setSelectedDayData({
                    dayName: day.dayName,
                    dateLabel: day.dateLabel,
                    dateStr: day.dateStr,
                    tasks: day.dayTasks
                  })}
                  className={`flex flex-col items-center justify-between py-3.5 px-1 sm:py-4 sm:px-2 rounded-2xl border text-center transition-all cursor-pointer relative ${borderStyle}`}
                >
                  <span className="text-[10px] sm:text-xs font-bold font-mono tracking-wider">{day.dayName}</span>
                  <div className="my-2.5 flex items-center justify-center min-h-[20px]">
                    {statusIcon}
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] sm:text-[10px] font-mono opacity-80 block">{day.dateLabel}</span>
                    {taskCount > 0 && (
                      <span className="text-[8px] font-mono uppercase bg-black/10 dark:bg-white/10 px-1 py-0.2 rounded-sm font-black text-current">
                        {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Day Checklist Drawer View Modal */}
      <AnimatePresence>
        {selectedDayData && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              {/* Modal header */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-indigo-300">
                      Cheklist Inspect • {selectedDayData.dayName} ({selectedDayData.dateLabel})
                    </h3>
                    <p className="text-xs font-semibold text-slate-300">Day Target Actions</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDayData(null)}
                  className="p-1 px-2.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-all text-xs font-bold uppercase font-mono tracking-widest cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-4 max-h-[350px] overflow-y-auto">
                {selectedDayData.tasks.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-mono uppercase tracking-wider font-bold">
                      {selectedDayData.tasks.length} items registered for this day:
                    </p>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedDayData.tasks.map((task) => {
                        const isDone = task.status === 'completed';
                        return (
                          <div key={task.id} className="py-2.5 flex items-center justify-between gap-3 first:pt-0 last:pb-0">
                            <div className="min-w-0 flex-1 flex items-start gap-2.5">
                              {onToggleStatus ? (
                                <button
                                  onClick={() => {
                                    onToggleStatus(task);
                                    // Live update state ref so popover shows change instantly
                                    setSelectedDayData(prev => {
                                      if (!prev) return null;
                                      return {
                                        ...prev,
                                        tasks: prev.tasks.map(t => t.id === task.id ? { ...t, status: isDone ? 'pending' : 'completed' } : t)
                                      };
                                    });
                                  }}
                                  className="mt-0.5 text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors shrink-0"
                                >
                                  {isDone ? (
                                    <CheckCircle2 className="w-4.5 h-4.5 text-indigo-500 fill-indigo-500/10" />
                                  ) : (
                                    <div className="w-4.5 h-4.5 rounded-full border-2 border-slate-300 dark:border-slate-700" />
                                  )}
                                </button>
                              ) : (
                                <span className="mt-1 shrink-0">
                                  {isDone ? (
                                    <CheckCircle2 className="w-4.5 h-4.5 text-indigo-500" />
                                  ) : (
                                    <div className="w-4 h-4 rounded-full border border-slate-300" />
                                  )}
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <h4 className={`text-xs font-bold text-slate-800 dark:text-slate-200 capitalize truncate ${isDone ? 'line-through text-slate-400 dark:text-slate-500 font-normal' : ''}`}>
                                  {task.title}
                                </h4>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate">
                                  {task.description || 'No description provided.'}
                                </p>
                              </div>
                            </div>

                            <span className={`text-[8.5px] px-2 py-0.5 rounded-md font-bold uppercase shrink-0 font-mono ${
                              task.priority === 'high'
                                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                : task.priority === 'medium'
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                  : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                            }`}>
                              {task.priority}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-slate-400 dark:text-slate-500">
                    <Sparkles className="w-10 h-10 mx-auto text-amber-400 animate-pulse mb-3" />
                    <p className="font-bold text-slate-750 dark:text-slate-300 text-sm">Perfect Slate Guaranteed</p>
                    <p className="text-xs text-slate-505 dark:text-slate-404 mt-1 leading-relaxed">
                      No tasks are pending or completed on this day.<br />
                      Enjoy the relaxation, or add a checklist.
                    </p>
                  </div>
                )}
              </div>

              {/* Modal footer */}
              <div className="bg-slate-50/80 dark:bg-slate-950/60 p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={() => setSelectedDayData(null)}
                  className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Close Drawer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple Compass Icon helper to avoid import typos
function CompassIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );
}
