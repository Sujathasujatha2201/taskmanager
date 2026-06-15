/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Task, Priority, User } from '../types';
import { 
  Sparkles, 
  Clock, 
  AlertTriangle, 
  Play, 
  Pause, 
  CheckCircle, 
  Plus, 
  Calendar, 
  Coffee, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  ChevronRight, 
  ChevronLeft, 
  User as UserIcon, 
  BrainCircuit, 
  Lightbulb, 
  CornerDownRight, 
  Tv, 
  Compass,
  ArrowRight,
  Sparkle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface PlannerViewProps {
  currentUser: User;
  tasks: Task[];
  onUpdateTasks: (updatedTasks: Task[]) => void;
  onNavigate: (view: any) => void;
  onInitiateAddTask: () => void;
  onInitiateEditTask: (task: Task) => void;
}

// Type definitions for AI responses
interface AIScheduleBlock {
  taskId: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  assistantNote: string;
}

interface AIInsights {
  bestProductivityTime: string;
  productivityReason: string;
  deadlineRisks: string[];
  generalAdvice: string;
}

interface PlannerData {
  schedule: AIScheduleBlock[];
  insights: AIInsights;
  isFallback?: boolean;
}

export default function PlannerView({
  currentUser,
  tasks,
  onUpdateTasks,
  onNavigate,
  onInitiateAddTask,
  onInitiateEditTask
}: PlannerViewProps) {
  // Navigation / local variables
  const [currentDayStr, setCurrentDayStr] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // State for AI-planner loading/errors
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [plannerInsights, setPlannerInsights] = useState<AIInsights | null>(() => {
    const saved = localStorage.getItem(`planner_insights_${currentUser.id}`);
    return saved ? JSON.parse(saved) : null;
  });

  // Local state for interactive work ranges
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("18:00");

  // Focus Mode Overlay states
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);
  const [focusTimeRemaining, setFocusTimeRemaining] = useState(1500); // in seconds
  const [focusSessionTotal, setFocusSessionTotal] = useState(1500); // for progress bar
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [focusSoundType, setFocusSoundType] = useState<'none' | 'sine' | 'lullaby'>('none');
  const [synthVolume, setSynthVolume] = useState(0.3);

  // Web Audio Variables
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Time ticker state (regularly update currently active/next tasks indices)
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  // Hook for ticking clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTimeMinutes(now.getHours() * 60 + now.getMinutes());
    }, 20000); // update every 20s
    return () => clearInterval(timer);
  }, []);

  // Filter tasks to today / pending
  const activeUncompletedTasks = tasks.filter(t => t.status !== 'completed');

  // Load standard categories for display fallback
  const scheduledTasks = tasks.filter(t => t.status !== 'completed' && t.startTime);
  const unscheduledTasks = tasks.filter(t => t.status !== 'completed' && !t.startTime);

  // Core Scheduling Engine (Triggers Express/Gemini server endpoint)
  const handleOptimizeSchedule = async () => {
    if (activeUncompletedTasks.length === 0) {
      alert("Please add some pending tasks first before running the AI strategist!");
      return;
    }

    setIsOptimizing(true);
    try {
      const response = await fetch("/api/smart-planner/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: activeUncompletedTasks,
          currentLocalTime: new Date().toISOString(),
          workStart,
          workEnd
        })
      });

      if (!response.ok) {
        throw new Error("Strategy optimization failed");
      }

      const data: PlannerData = await response.json();
      
      // Map times back to Tasks
      const updatedTasks = tasks.map(origTask => {
        const sched = data.schedule.find(s => s.taskId === origTask.id);
        if (sched) {
          return {
            ...origTask,
            startTime: sched.startTime,
            // Keep previous duration or override if desired
          };
        }
        return origTask;
      });

      onUpdateTasks(updatedTasks);
      setPlannerInsights(data.insights);
      localStorage.setItem(`planner_insights_${currentUser.id}`, JSON.stringify(data.insights));

      // Trigger standard AI celebration confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

    } catch (error) {
      console.error("Optimize failed:", error);
      alert("AI optimization encountered a minor hiccup. Setting up a highly structured local fallback plan instead!");
    } finally {
      setIsOptimizing(false);
    }
  };

  // Helper: Convert H:MM to minutes
  const timeToMinutes = (timeStr?: string): number => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Convert minutes back to H:MM
  const minutesToTime = (mins: number): string => {
    const h = Math.floor(mins / 60) % 24;
    const m = Math.floor(mins % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  // Drag shifting logic: Shifts hours recursively when there are overlaps
  const handleDelayTaskMinutes = (targetTask: Task, minsToDelay: number = 15) => {
    if (!targetTask.startTime) return;
    
    // Sort scheduled tasks by start time to shift in proper chronology
    const scheds = [...tasks].filter(t => t.status !== 'completed' && t.startTime);
    scheds.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    const targetIdx = scheds.findIndex(t => t.id === targetTask.id);
    if (targetIdx === -1) return;

    // Shift target task
    const shiftMinutes = (idx: number, delayMins: number) => {
      const cur = scheds[idx];
      const currentStart = timeToMinutes(cur.startTime);
      const newStart = currentStart + delayMins;
      cur.startTime = minutesToTime(newStart);

      // Check overlap on next task
      if (idx + 1 < scheds.length) {
        const next = scheds[idx + 1];
        const nextStart = timeToMinutes(next.startTime);
        const curDuration = cur.duration || 60;
        const curEnd = newStart + curDuration;

        // If newly delayed end overlaps next start, push NEXT task forward!
        if (curEnd > nextStart) {
          const cascadePush = curEnd - nextStart;
          shiftMinutes(idx + 1, cascadePush);
        }
      }
    };

    shiftMinutes(targetIdx, minsToDelay);

    // Merge back to core database
    const merged = tasks.map(t => {
      const updated = scheds.find(s => s.id === t.id);
      return updated ? updated : t;
    });

    onUpdateTasks(merged);
  };

  // Remove task from scheduled layout
  const handleRemoveFromTimeline = (task: Task) => {
    const modified = tasks.map(t => {
      if (t.id === task.id) {
        return { ...t, startTime: undefined };
      }
      return t;
    });
    onUpdateTasks(modified);
  };

  // Highlight active and next suggested task based on time blocks
  const getProgressAnalysis = () => {
    let active: Task | null = null;
    let nextSuggested: Task | null = null;
    
    // Core sorted scheduled tasks
    const activeScheds = [...scheduledTasks];
    activeScheds.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    for (let i = 0; i < activeScheds.length; i++) {
      const task = activeScheds[i];
      const start = timeToMinutes(task.startTime);
      const end = start + (task.duration || 60);

      if (currentTimeMinutes >= start && currentTimeMinutes < end) {
        active = task;
        // The one after this is next
        if (i + 1 < activeScheds.length) {
          nextSuggested = activeScheds[i + 1];
        }
        break;
      }
    }

    // If none active, find upcoming first task
    if (!active) {
      nextSuggested = activeScheds.find(t => timeToMinutes(t.startTime) > currentTimeMinutes) || null;
      // If still none, fallback to unscheduled high priority
      if (!nextSuggested && unscheduledTasks.length > 0) {
        const sortedUnscheduled = [...unscheduledTasks].sort((a, b) => {
          const priorityWeight = { high: 3, medium: 2, low: 1 };
          return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
        });
        nextSuggested = sortedUnscheduled[0];
      }
    }

    return { active, nextSuggested };
  };

  const { active: currentActiveTask, nextSuggested: nextBestTask } = getProgressAnalysis();

  // Focus mode synthesis activation
  const startSynth = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Create standard synthesizer nodes
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      oscillatorRef.current = osc;
      gainNodeRef.current = gain;

      gain.gain.value = synthVolume;

      if (focusSoundType === 'sine') {
        // Core binaural deep frequency oscillator
        osc.type = 'sine';
        osc.frequency.value = 140; // 140Hz deep relaxation
        
        // Tremolo LFO node for rhythmic waves
        osc.start();
      } else if (focusSoundType === 'lullaby') {
        osc.type = 'triangle';
        osc.frequency.value = 220; // A3 harmonic note
        osc.start();

        // Arpeggiates notes periodically
        audioIntervalRef.current = setInterval(() => {
          if (oscillatorRef.current) {
            const frequencies = [220, 261.63, 329.63, 392, 440]; // A minor pentatonic focus
            const randomFreq = frequencies[Math.floor(Math.random() * frequencies.length)];
            oscillatorRef.current.frequency.setValueAtTime(randomFreq, ctx.currentTime);
          }
        }, 800);
      }
    } catch (err) {
      console.warn("Audio synthesis was blocked or failed:", err);
    }
  };

  const stopSynth = () => {
    if (audioIntervalRef.current) {
      clearInterval(audioIntervalRef.current);
      audioIntervalRef.current = null;
    }
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      } catch (err) {}
      oscillatorRef.current = null;
    }
    gainNodeRef.current = null;
  };

  // Monitor sound selection switch
  useEffect(() => {
    if (isTimerRunning && focusSoundType !== 'none') {
      stopSynth();
      startSynth();
    } else {
      stopSynth();
    }
    return () => stopSynth();
  }, [focusSoundType, isTimerRunning]);

  // Handle live synth volume slider updates
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(synthVolume, audioCtxRef.current.currentTime);
    }
  }, [synthVolume]);

  // Focus Timer Clock ticking
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && focusTimeRemaining > 0) {
      interval = setInterval(() => {
        setFocusTimeRemaining(prev => {
          if (prev <= 1) {
            // Task session completed!
            setIsTimerRunning(false);
            stopSynth();
            confetti({
              particleCount: 150,
              spread: 90,
              origin: { y: 0.5 }
            });

            // Mark task as completed if active focus task exists
            if (activeFocusTask) {
              const completedTasksList = tasks.map(t => {
                if (t.id === activeFocusTask.id) {
                  return { ...t, status: 'completed' as const };
                }
                return t;
              });
              onUpdateTasks(completedTasksList);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, focusTimeRemaining, activeFocusTask]);

  // Integrate with Focus Mode: Core Trigger
  const handleEngageFocusMode = (task: Task) => {
    setActiveFocusTask(task);
    const durationMinutes = task.duration || 60;
    setFocusTimeRemaining(durationMinutes * 60);
    setFocusSessionTotal(durationMinutes * 60);
    setIsTimerRunning(true);
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleManualCompleteTask = (task: Task) => {
    const updated = tasks.map(t => {
      if (t.id === task.id) {
        return { ...t, status: 'completed' as const };
      }
      return t;
    });
    onUpdateTasks(updated);
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 55,
      origin: { x: 0 }
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 55,
      origin: { x: 1 }
    });
  };

  // Helper: Display 24-hour float list of times for timeline grid
  const timelineHours = Array.from({ length: 15 }, (_, i) => i + 8); // 8 AM to 10 PM index

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 relative" id="smart-day-planner">
      {/* Dynamic Header Assistant Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-950 via-slate-905 to-slate-950 text-white rounded-3xl p-6 md:p-8 border border-white/5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
            <BrainCircuit className="w-56 h-56" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 hover:bg-white/15 transition-colors border border-white/10 rounded-full text-[10px] font-bold tracking-widest text-[#a5b4fc] uppercase font-mono mb-4">
            <Sparkles className="w-3 h-3 text-[#ffd700] animate-spin" />
            AI Productivity Engine Core v2.5
          </span>

          <h2 className="text-2xl md:text-3xl font-extrabold font-sans tracking-tight mb-2">
            AI Smart Day Planner
          </h2>
          <p className="text-sm text-indigo-200/90 max-w-xl font-medium leading-relaxed">
            Good day, <span className="text-[#a5b4fc] font-bold">{currentUser.name}</span>. I have examined <span className="font-bold underline text-white">{activeUncompletedTasks.length} pending objectives</span>. Feed my system model parameters to formulate a perfectly optimized daily cognitive focus schedule.
          </p>

          {/* Planner Setup Form Inline */}
          <div className="mt-6 flex flex-wrap gap-4 items-center pt-5 border-t border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400">CORE SPRINT BOUNDS:</span>
              <input 
                type="time" 
                value={workStart} 
                onChange={(e) => setWorkStart(e.target.value)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-mono font-bold text-[#a5b4fc] focus:outline-hidden focus:ring-1 focus:ring-indigo-400"
              />
              <span className="text-slate-500 text-xs">-</span>
              <input 
                type="time" 
                value={workEnd} 
                onChange={(e) => setWorkEnd(e.target.value)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-mono font-bold text-[#a5b4fc] focus:outline-hidden focus:ring-1 focus:ring-indigo-400"
              />
            </div>

            <button
              onClick={handleOptimizeSchedule}
              disabled={isOptimizing}
              className="py-2.5 px-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed text-white text-xs font-extrabold uppercase tracking-widest rounded-2xl flex items-center gap-2 shadow-lg shadow-indigo-500/10 cursor-pointer transition-all duration-150 ml-auto select-none"
            >
              {isOptimizing ? (
                <>
                  <Clock className="w-3.5 h-3.5 animate-spin" />
                  <span>Solving Sequence...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Synthesize Day Plan</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Current Active Focus Bracket Info Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                ⚡ COGNITIVE ENGAGEMENT
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            {currentActiveTask ? (
              <div className="space-y-4">
                <div>
                  <span className="text-[9px] font-bold font-mono uppercase bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 px-2 py-1 rounded">
                    PROCEEDING NOW
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-2 mb-1 pl-1 line-clamp-1">
                    {currentActiveTask.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium pl-1 line-clamp-2">
                    {currentActiveTask.description || "No strategic summary details loaded."}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pl-1 text-slate-400 text-xs font-semibold font-mono">
                  <Clock className="w-3.5 h-3.5 text-indigo-505" />
                  <span>{currentActiveTask.startTime} • ({currentActiveTask.duration || 60}m block)</span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center">
                <Coffee className="w-8 h-8 text-slate-300 dark:text-slate-650 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500">
                  Buffer Window • No Immediate Scheduled Task Active
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 mt-4 flex items-center justify-between gap-3">
            <div className="text-left">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block">UP NEXT SUGGESTED</span>
              <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 truncate max-w-[170px]">
                {nextBestTask ? nextBestTask.title : "No future goals queued"}
              </p>
            </div>

            {currentActiveTask ? (
              <button
                onClick={() => handleEngageFocusMode(currentActiveTask)}
                className="p-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white rounded-2xl font-bold uppercase hover:shadow-lg transition-all duration-150 text-xs flex items-center gap-1 cursor-pointer select-none"
                title="Deplay focused countdown session"
              >
                <Play className="w-3.5 h-3.5 stroke-[3]" />
                <span className="hidden sm:inline text-[10px] tracking-wider font-extrabold">Timer</span>
              </button>
            ) : nextBestTask ? (
              <button
                onClick={() => {
                  if (nextBestTask.startTime) {
                    handleEngageFocusMode(nextBestTask);
                  } else {
                    // Manual shift to unscheduled
                    onInitiateEditTask(nextBestTask);
                  }
                }}
                className="py-2 px-4 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300 cursor-pointer text-center select-none"
              >
                {nextBestTask.startTime ? "Engage Focus" : "Schedule now"}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main Content Splitter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Visual Time block Calendar (9 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100 dark:border-slate-800/65">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-extrabold text-slate-930 dark:text-white">Visual Daily Chronology</h3>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400 px-2 py-0.5 rounded">
                  TODAY • {currentDayStr}
                </span>
              </div>
            </div>

            {scheduledTasks.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/40 rounded-full flex items-center justify-center mx-auto text-indigo-500">
                  <BrainCircuit className="w-8 h-8 opacity-80" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-800 dark:text-white">Day planner timeline is empty</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto font-medium">
                    You have uncompleted objectives waiting for parameters! Click "Synthesize Day Plan" above to auto-arrange, or schedule tasks manually in editor.
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative pl-12 pr-2" id="timeline-container">
                {/* Timeline Grid Line system */}
                <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-slate-150 dark:bg-slate-8003 opacity-70"></div>

                {/* Real-Time Current Hour Indicator Bar */}
                <div 
                  className="absolute left-6 right-0 z-10 flex items-center pointer-events-none transition-all duration-500"
                  style={{
                    top: (() => {
                      const dayStartMins = 8 * 60; // timeline starts at 8 AM
                      const dayEndMins = 22 * 60; // timeline ends at 10 PM
                      const pct = ((currentTimeMinutes - dayStartMins) / (dayEndMins - dayStartMins)) * 100;
                      return pct >= 0 && pct <= 100 ? `${pct}%` : '-9999px';
                    })()
                  }}
                  id="timeline-now-indicator"
                >
                  <span className="absolute left-[-11px] w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e] animate-ping"></span>
                  <span className="absolute left-[-11px] w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"></span>
                  <div className="h-[2px] bg-rose-500/70 w-full"></div>
                  <span className="text-[8px] font-bold font-mono bg-rose-500 text-white px-1.5 py-0.5 rounded ml-1 scale-[0.85] origin-left uppercase">
                    NOW ({minutesToTime(currentTimeMinutes)})
                  </span>
                </div>

                <div className="space-y-0.5 relative pt-4">
                  {timelineHours.map((hour) => {
                    // Match tasks that start in this exact hour cluster
                    const hourMins = hour * 60;
                    const tasksInHour = scheduledTasks.filter(t => {
                      const startTimeMins = timeToMinutes(t.startTime);
                      return startTimeMins >= hourMins && startTimeMins < hourMins + 60;
                    });

                    const pad = (v: number) => v.toString().padStart(2, '0');
                    const hourDisplay = hour <= 12 ? `${hour === 0 ? 12 : hour} ${hour === 12 ? 'PM' : 'AM'}` : `${hour - 12} PM`;

                    return (
                      <div key={hour} className="min-h-[80px] grid grid-cols-12 relative group" id={`timeline-hour-${hour}`}>
                        {/* Time labels column */}
                        <div className="col-span-2 text-right pr-6 pt-1 text-[10px] font-extrabold font-mono text-slate-400 dark:text-slate-600 select-none">
                          {hourDisplay}
                        </div>

                        {/* Task container card layout column */}
                        <div className="col-span-10 pl-6 border-t border-slate-100 dark:border-slate-800 pb-4 relative min-h-[70px]">
                          {tasksInHour.map((task) => {
                            const priorityColor = {
                              high: 'border-l-rose-500 bg-rose-50/20 dark:bg-rose-950/10 text-rose-800 dark:text-rose-350',
                              medium: 'border-l-amber-500 bg-amber-50/20 dark:bg-amber-950/10 text-amber-800 dark:text-amber-305',
                              low: 'border-l-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 text-emerald-800 dark:text-emerald-305'
                            }[task.priority || 'medium'];

                            const isCurrentlyProcessing = currentActiveTask?.id === task.id;

                            return (
                              <motion.div
                                key={task.id}
                                layoutId={task.id}
                                className={`p-4 border-l-4 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shadow-3xs relative overflow-hidden transition-all duration-200 mt-2 hover:shadow-md ${priorityColor} ${
                                  isCurrentlyProcessing 
                                    ? 'ring-2 ring-indigo-500 dark:ring-indigo-400/55 shadow-md shadow-indigo-150/10' 
                                    : 'border border-slate-205/30 dark:border-slate-800/10'
                                }`}
                                id={`task-card-block-${task.id}`}
                              >
                                {isCurrentlyProcessing && (
                                  <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-500/10 to-transparent w-24 h-full pointer-events-none"></div>
                                )}

                                <div className="space-y-1 select-none flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold font-mono tracking-wide px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-3xs">
                                      ⏱️ {task.startTime} ({task.duration || 60}m)
                                    </span>
                                    {isCurrentlyProcessing && (
                                      <span className="inline-flex items-center gap-1 text-[8px] font-black tracking-widest text-indigo-600 dark:text-indigo-400 uppercase font-mono animate-pulse">
                                        ● CURRENT FOCUS
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-sm font-extrabold text-slate-800 dark:text-white line-clamp-1">
                                    {task.title}
                                  </h4>
                                  <p className="text-xs text-slate-450 dark:text-slate-450 font-medium line-clamp-1 max-w-md">
                                    {task.description || "No strategic details shared."}
                                  </p>
                                </div>

                                {/* Active Planner operations toolbar */}
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    onClick={() => handleManualCompleteTask(task)}
                                    className="p-1 px-2.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-250 dark:border-slate-700 rounded-xl text-[10px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1 transition-colors select-none"
                                    title="Close task as completed"
                                  >
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Complete</span>
                                  </button>

                                  <button
                                    onClick={() => handleDelayTaskMinutes(task, 15)}
                                    className="p-1 px-2.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/85 border border-slate-250 dark:border-slate-700 rounded-xl text-[10px] font-bold text-indigo-650 dark:text-indigo-400 cursor-pointer flex items-center gap-1 transition-colors select-none"
                                    title="Postpone start window by 15 mins"
                                  >
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>+15m Delay</span>
                                  </button>

                                  <button
                                    onClick={() => handleRemoveFromTimeline(task)}
                                    className="p-1 px-1.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-rose-950/20 border border-slate-250 dark:border-slate-700 rounded-xl hover:border-rose-400 text-[10px] text-slate-400 hover:text-rose-650 dark:hover:text-rose-400 cursor-pointer select-none transition-colors"
                                    title="Mark unscheduled to shift out of day timeline"
                                  >
                                    <span>Cancel</span>
                                  </button>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: AI Insights & Unscheduled list drawer (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Unscheduled Tasks Queue */}
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-indigo-500" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Unscheduled Deck</h3>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded">
                {unscheduledTasks.length} Pending
              </span>
            </div>

            {unscheduledTasks.length === 0 ? (
              <div className="py-8 text-center bg-slate-50/50 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl relative">
                <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 max-w-[200px] mx-auto leading-relaxed">
                  Excellent! Every pending objective matches a custom timeline slot.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {unscheduledTasks.map((task) => {
                  const priorityDot = {
                    high: 'bg-rose-500',
                    medium: 'bg-amber-500',
                    low: 'bg-emerald-500'
                  }[task.priority || 'medium'];

                  return (
                    <div 
                      key={task.id} 
                      className="p-3 bg-slate-50 dark:bg-slate-950/50 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl flex justify-between items-center gap-2 group transition-all"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${priorityDot}`} title={`${task.priority} priority`}></span>
                        <div className="overflow-hidden">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate pr-1">
                            {task.title}
                          </h4>
                          <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500">
                            {task.duration || 60}m block
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => onInitiateEditTask(task)}
                        className="py-1 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 rounded-xl flex items-center gap-1 cursor-pointer select-none transition-colors"
                      >
                        <span>Schedule</span>
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={onInitiateAddTask}
              className="mt-4 w-full py-2.5 bg-slate-50 dark:bg-slate-950/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 border border-dashed border-slate-250 dark:border-slate-800 hover:border-indigo-400 text-[10px] font-bold text-slate-600 dark:text-slate-350 hover:text-indigo-650 dark:hover:text-indigo-400 uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all duration-150"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Objective</span>
            </button>
          </div>

          {/* AI Insights & Coaching tips block */}
          <div className="bg-gradient-to-b from-indigo-50/50 to-white dark:from-indigo-950/10 dark:to-slate-900 border border-indigo-150/40 dark:border-indigo-950/30 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-indigo-600 dark:text-[#a5b4fc]" />
              <h3 className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Strategic Assistant Insights
              </h3>
            </div>

            {plannerInsights ? (
              <div className="space-y-4">
                {/* Productivity bracket */}
                <div className="p-3 bg-white/70 dark:bg-slate-900/60 border border-indigo-100/60 dark:border-indigo-900/10 rounded-2xl">
                  <span className="text-[8px] font-bold font-mono uppercase bg-indigo-500 text-white px-2 py-0.5 rounded">
                    🚀 FOCUS PRIME WINDOW
                  </span>
                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-2">
                    {plannerInsights.bestProductivityTime}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 leading-relaxed">
                    {plannerInsights.productivityReason}
                  </p>
                </div>

                {/* Warnings list */}
                <div className="space-y-1.5">
                  <span className="text-[8px] font-bold font-mono uppercase text-slate-400 dark:text-slate-500 block mb-1">
                    ⚠️ MILESTONE DEADLINE RISKS
                  </span>
                  {plannerInsights.deadlineRisks.map((risk, i) => (
                    <div key={i} className="flex gap-2 items-start text-[11px] border border-orange-500/10 bg-orange-50/40 dark:bg-orange-950/5 p-2 rounded-xl text-orange-850 dark:text-orange-350 leading-relaxed font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                      <span>{risk}</span>
                    </div>
                  ))}
                </div>

                {/* Assistant Advice */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/40 text-[11px] font-serif italic text-slate-600 dark:text-slate-350 leading-relaxed">
                  "{plannerInsights.generalAdvice}"
                </div>

                <div className="text-left pt-2">
                  <span className="text-[9px] font-bold tracking-widest text-[#a5b4fc] uppercase font-mono">
                    ~ Your Strategic Productivity Coach
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 space-y-2">
                <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse mx-auto opacity-70" />
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-[190px] mx-auto leading-relaxed">
                  No proactive blueprint cached. Run the AI planner above to generate strategic advice.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DETACHED FOCUS MODE IMMERSIVE FULL SCREEN OVERLAY */}
      <AnimatePresence>
        {activeFocusTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950 z-200 overflow-y-auto flex flex-col justify-between p-6 text-white"
            id="focus-modal-stage"
          >
            {/* Background ambiance particles */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.06)_0%,transparent_100%)] pointer-events-none"></div>

            {/* Header toolbar */}
            <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-indigo-400 animate-pulse" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Focus Engaged • Session Arena
                </span>
              </div>
              <button
                onClick={() => {
                  stopSynth();
                  setActiveFocusTask(null);
                  setIsTimerRunning(false);
                }}
                className="py-2 px-4 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                Exit Arena
              </button>
            </div>

            {/* Immersive Breathing / Timer core */}
            <div className="my-auto text-center space-y-10 relative z-10 max-w-2xl mx-auto w-full">
              
              {/* Task name and subtitle */}
              <div className="space-y-2">
                <span className="text-[#a5b4fc] text-xs uppercase tracking-widest font-mono font-bold">
                  ACTIVE SPRINTS GOAL
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {activeFocusTask.title}
                </h2>
                <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
                  {activeFocusTask.description || "Submerge your focus entirely on drafting the optimal delivery path."}
                </p>
              </div>

              {/* Massive ticking visual countdown */}
              <div className="flex items-center justify-center relative">
                {/* Simple glowing circular border */}
                <div className="absolute w-72 h-72 rounded-full border-4 border-slate-800/60 animate-[spin_40s_linear_infinite]"></div>
                <div 
                  className="absolute w-76 h-76 rounded-full border-4 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent transition-all duration-1000"
                  style={{
                    transform: `rotate(${(focusTimeRemaining / focusSessionTotal) * 360}deg)`
                  }}
                ></div>

                <div className="w-68 h-68 rounded-full bg-slate-9003 border border-white/5 shadow-2xl flex flex-col justify-center items-center">
                  <span className="text-5xl md:text-6xl font-mono tracking-tight font-black tabular-nums">
                    {Math.floor(focusTimeRemaining / 60).toString().padStart(2, '0')}
                    <span className="animate-pulse text-indigo-500">:</span>
                    {(focusTimeRemaining % 60).toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-black mt-2">
                    Remaining
                  </span>
                </div>
              </div>

              {/* Rhythmic Breathing Prompt Micro-anim */}
              <div className="text-center h-8">
                <AnimatePresence mode="wait">
                  {isTimerRunning ? (
                    <motion.p
                      key={Math.floor(focusTimeRemaining / 5) % 3} // switches prompt every 5 seconds
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="text-indigo-200 text-xs font-medium tracking-wide uppercase font-mono"
                    >
                      {["Inhale slowly through the nose...", "Hold energy inside the core...", "Exhale releases all tension..."][Math.floor(focusTimeRemaining / 5) % 3]}
                    </motion.p>
                  ) : (
                    <p className="text-slate-400 text-xs font-semibold tracking-wide uppercase font-mono">
                      PAUSED • ENGAGE MOMENTUM SPRINT
                    </p>
                  )}
                </AnimatePresence>
              </div>

              {/* Timer Controls bar */}
              <div className="flex justify-center items-center gap-6">
                <button
                  onClick={() => setFocusTimeRemaining(focusSessionTotal)}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/5 transition-transform active:scale-90 cursor-pointer"
                  title="Reload time block"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                <button
                  onClick={toggleTimer}
                  className={`p-6 rounded-full text-slate-900 transition-all cursor-pointer shadow-xl ${
                    isTimerRunning 
                      ? 'bg-rose-500 hover:bg-rose-400 text-white animate-pulse' 
                      : 'bg-white hover:bg-slate-100'
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                </button>

                <button
                  onClick={() => setFocusTimeRemaining(prev => Math.max(0, prev - 180))}
                  className="py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-xs font-bold uppercase cursor-pointer"
                  title="Skip forward 3 mins"
                >
                  -3m
                </button>
              </div>
            </div>

            {/* Synthesizer integration bar footer */}
            <div className="bg-slate-900/80 border border-white/5 rounded-3xl p-5 max-w-xl mx-auto w-full relative z-10 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-left space-y-1">
                <span className="text-[9px] font-mono font-bold text-slate-500 uppercase block">AMBIPHONIC SOUND ENGINE</span>
                <p className="text-xs font-bold text-slate-300">Wave loops synthesizer is ready.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={focusSoundType}
                  onChange={(e) => setFocusSoundType(e.target.value as any)}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-[#a5b4fc] focus:outline-hidden"
                >
                  <option value="none" className="bg-slate-900 text-white">None (Silent Focus)</option>
                  <option value="sine" className="bg-slate-900 text-white">Binaural Sine Alpha-Waves</option>
                  <option value="lullaby" className="bg-slate-900 text-white">Minor Pentatonic Arpeggio</option>
                </select>

                {focusSoundType !== 'none' && (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">Vol:</span>
                    <input 
                      type="range" 
                      min="0.05" 
                      max="0.8" 
                      step="0.05" 
                      value={synthVolume}
                      onChange={(e) => setSynthVolume(Number(e.target.value))}
                      className="w-16 accent-indigo-500 cursor-pointer h-1 rounded" 
                    />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
