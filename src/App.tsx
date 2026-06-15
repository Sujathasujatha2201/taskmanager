/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ViewType, User, Task, Priority, TaskStatus } from './types';
import { 
  initializeStorage, 
  getSession, 
  setSession, 
  getTasks, 
  saveTask, 
  deleteTask 
} from './utils/storage';

// Component imports
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import LoginView from './components/LoginView';
import SignupView from './components/SignupView';
import DashboardStats from './components/DashboardStats';
import TaskCard from './components/TaskCard';
import TaskFormView from './components/TaskFormView';
import ProfileView from './components/ProfileView';
import PlannerView from './components/PlannerView';

import { AnimatePresence, motion } from 'motion/react';

// Icon imports for Dashboard
import { 
  Search, 
  PlusCircle, 
  SlidersHorizontal, 
  Clock, 
  CheckSquare, 
  Calendar, 
  TrendingUp, 
  ArrowUpDown, 
  FolderOpen,
  Sparkles,
  Flame,
  Target,
  Zap
} from 'lucide-react';

export default function App() {
  // Authentication & View Orchestration States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isTaskFormModalOpen, setIsTaskFormModalOpen] = useState(false);

  // Sound and Toast States
  const [isSoundEnabled, setIsSoundEnabled] = useState(() => {
    return localStorage.getItem('task_manager_sound') !== 'disabled';
  });
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);

  const handleToggleSound = () => {
    const updated = !isSoundEnabled;
    setIsSoundEnabled(updated);
    if (updated) {
      localStorage.setItem('task_manager_sound', 'enabled');
    } else {
      localStorage.setItem('task_manager_sound', 'disabled');
    }
  };

  const triggerToast = (message: string) => {
    const id = 'toast-' + Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Dark mode state with LocalStorage integration
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('task_manager_theme');
    return saved === 'dark';
  });

  // Apply dark mode class to body element dynamically
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('task_manager_theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('task_manager_theme', 'light');
    }
  }, [isDarkMode]);

  // Filter, Search, and Sort States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');
  const [filterCategory, setFilterCategory] = useState<string | 'all'>('all');
  const [filterDueAlert, setFilterDueAlert] = useState<'all' | 'today' | 'tomorrow' | 'overdue'>('all');
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'tasks' | 'timeline'>('overview');

  // Categories state with preset categories list + user-defined custom categories
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('task_manager_categories');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore error and proceed
      }
    }
    return ['education', 'work', 'project', 'personal', 'health & Fitness', 'finance', 'shopping', 'home', 'events', 'goals'];
  });

  const handleAddCategory = (newCat: string) => {
    const cleaned = newCat.trim();
    if (!cleaned) return;
    if (categories.some(c => c.toLowerCase() === cleaned.toLowerCase())) return;
    const updated = [...categories, cleaned];
    setCategories(updated);
    localStorage.setItem('task_manager_categories', JSON.stringify(updated));
  };

  // Initialize storage once on mount
  useEffect(() => {
    initializeStorage();
    const sessionUser = getSession();
    if (sessionUser) {
      setCurrentUser(sessionUser);
      // If user has a session, default them to the dashboard
      setCurrentView('dashboard');
      // Fetch tasks for the session user
      setTasks(getTasks(sessionUser.id));
    }
  }, []);

  // Sync tasks when currentUser updates or when modifications happen
  const refreshTasks = (userId: string) => {
    setTasks(getTasks(userId));
  };

  // Auth Action Handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setSession(user);
    setCurrentView('dashboard');
    refreshTasks(user.id);
  };

  const handleSignupSuccess = (user: User) => {
    setCurrentUser(user);
    setSession(user);
    setCurrentView('dashboard');
    refreshTasks(user.id);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSession(null);
    setCurrentView('home');
    setTasks([]);
  };

  // Task CRUD Handlers
  const handleToggleTaskStatus = (task: Task) => {
    if (!currentUser) return;
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    const updatedTask: Task = {
      ...task,
      status: nextStatus,
    };
    saveTask(updatedTask);
    refreshTasks(currentUser.id);

    if (nextStatus === 'completed') {
      const positiveEncouragements = [
        "✅ Task Completed! Keep going 🔥",
        "🚀 Outstanding! Streak maintained!",
        "✨ Nicely done! Task crushed!",
        "🔥 Level Up! Productive flow active!"
      ];
      const randomPrompt = positiveEncouragements[Math.floor(Math.random() * positiveEncouragements.length)];
      triggerToast(randomPrompt);
    } else {
      triggerToast("↩️ Task marked pending.");
    }
  };

  const handleDeleteTask = (taskId: string) => {
    if (!currentUser) return;
    deleteTask(taskId);
    refreshTasks(currentUser.id);
  };

  const handleSaveTask = (
    title: string,
    description: string,
    dueDate: string,
    priority: Priority,
    category?: string,
    duration?: number,
    startTime?: string
  ) => {
    if (!currentUser) return;
    
    const newTask: Task = {
      id: taskToEdit ? taskToEdit.id : 'task-' + Date.now().toString(36),
      userId: currentUser.id,
      title,
      description,
      dueDate,
      priority,
      status: taskToEdit ? taskToEdit.status : 'pending',
      createdAt: taskToEdit ? taskToEdit.createdAt : new Date().toISOString(),
      category: category || undefined,
      duration: duration !== undefined ? duration : 60,
      startTime: startTime || undefined,
    };

    saveTask(newTask);
    refreshTasks(currentUser.id);
    setTaskToEdit(null);
    setIsTaskFormModalOpen(false);
  };

  // Profile data-resets
  const handleResetTasks = () => {
    if (!currentUser) return;
    // Remove tasks for this user and seed again
    localStorage.removeItem('task_manager_tasks');
    initializeStorage();
    refreshTasks(currentUser.id);
  };

  // Handle Edit Redirection
  const handleInitiateEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskFormModalOpen(true);
  };

  const handleInitiateAddTask = () => {
    setTaskToEdit(null);
    setIsTaskFormModalOpen(true);
  };

  // Filtering + Sorting Computation
  const getProcessedTasks = () => {
    // 1. Search Query Filter (covers title and description matching)
    let processed = tasks.filter(task => {
      const matchQuery = searchQuery.trim().toLowerCase();
      if (!matchQuery) return true;
      return (
        task.title.toLowerCase().includes(matchQuery) ||
        task.description.toLowerCase().includes(matchQuery)
      );
    });

    // 2. Status Badge Filter
    if (filterStatus !== 'all') {
      processed = processed.filter(task => task.status === filterStatus);
    }

    // 2.5 Category Filter
    if (filterCategory !== 'all') {
      processed = processed.filter(task => task.category === filterCategory);
    }

    // 2.7 Due Date Alert Filter
    if (filterDueAlert !== 'all') {
      const today = (() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      })();
      
      const tomorrowYMD = (() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      })();

      processed = processed.filter(task => {
        if (task.status === 'completed') return false;
        if (filterDueAlert === 'today') {
          return task.dueDate === today;
        }
        if (filterDueAlert === 'tomorrow') {
          return task.dueDate === tomorrowYMD;
        }
        if (filterDueAlert === 'overdue') {
          return task.dueDate < today;
        }
        return true;
      });
    }

    // 3. Sorting Engine
    processed.sort((a, b) => {
      if (sortBy === 'dueDate') {
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        return dateA - dateB; // earliest deadline first
      }

      if (sortBy === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority]; // highest priority first
      }

      if (sortBy === 'createdAt') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // newest first
      }

      return 0;
    });

    return processed;
  };

  const processedTasks = getProcessedTasks();

  // Welcome Section live metrics calculations
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
  const productivityScore = totalTasksCount > 0 
    ? Math.round((completedTasksCount / totalTasksCount) * 100) 
    : 100;

  // Localized today's date formatted as YYYY-MM-DD
  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const todayStr = getTodayStr();

  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const todayTasksCount = todayTasks.length;
  const todayPendingCount = todayTasks.filter(t => t.status === 'pending').length;

  // Dynamic Streak Calculation
  const getStreak = () => {
    if (tasks.length === 0) return 0;
    const completedDates = tasks
      .filter(t => t.status === 'completed')
      .map(t => t.createdAt ? t.createdAt.split('T')[0] : t.dueDate)
      .filter(Boolean);

    if (completedDates.length === 0) return 0;

    // Deduplicate dates and sort descending
    const uniqueDates = Array.from(new Set(completedDates)).sort().reverse() as string[];
    const todayLocal = getTodayStr();
    
    // Yesterday's local date
    const yesDate = new Date();
    yesDate.setDate(yesDate.getDate() - 1);
    const yesStr = `${yesDate.getFullYear()}-${String(yesDate.getMonth() + 1).padStart(2, '0')}-${String(yesDate.getDate()).padStart(2, '0')}`;

    // Streak is active only if there is a completion today or yesterday
    if (uniqueDates[0] !== todayLocal && uniqueDates[0] !== yesStr) {
      return 0;
    }

    let streak = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const d1 = new Date(uniqueDates[i]);
      const d2 = new Date(uniqueDates[i + 1]);
      const diffTime = Math.abs(d1.getTime() - d2.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak++;
      } else if (diffDays > 1) {
        break; // Streak broken
      }
    }
    return streak;
  };

  const currentStreak = getStreak();

  // Navigation controller helper
  const navigateTo = (view: ViewType) => {
    if (view === 'add-task') {
      handleInitiateAddTask();
      return;
    }
    setCurrentView(view);
  };

  // Main Render Switch helper
  const renderViewContent = () => {
    switch (currentView) {
      case 'home':
        return <HomeView onNavigate={navigateTo} />;

      case 'login':
        return <LoginView onLoginSuccess={handleLoginSuccess} onNavigate={navigateTo} />;

      case 'signup':
        return <SignupView onSignupSuccess={handleSignupSuccess} onNavigate={navigateTo} />;

      case 'profile':
        if (!currentUser) return <LoginView onLoginSuccess={handleLoginSuccess} onNavigate={navigateTo} />;
        return (
          <ProfileView 
            currentUser={currentUser} 
            onLogout={handleLogout} 
            tasks={tasks}
            onResetTasks={handleResetTasks}
            streak={currentStreak}
          />
        );

      case 'planner':
        if (!currentUser) return <LoginView onLoginSuccess={handleLoginSuccess} onNavigate={navigateTo} />;
        return (
          <PlannerView
            currentUser={currentUser}
            tasks={tasks}
            onUpdateTasks={(updated) => {
              updated.forEach((t) => saveTask(t));
              refreshTasks(currentUser.id);
            }}
            onNavigate={navigateTo}
            onInitiateAddTask={handleInitiateAddTask}
            onInitiateEditTask={(task) => {
              setTaskToEdit(task);
              setIsTaskFormModalOpen(true);
            }}
          />
        );

      case 'dashboard':
      default:
        if (!currentUser) return <HomeView onNavigate={navigateTo} />;

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
            
            {/* Elegant Header with Welcome Title & CTA button */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-indigo-150/10 dark:border-slate-850 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9.5px] font-mono font-black uppercase tracking-widest bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-350 border border-indigo-200 dark:border-indigo-900/40">
                  ⚡ personal workspace active
                </span>
                <img src="/icon.png" className="hidden" onError={(e) => { e.currentTarget.style.display='none'; }} referrerPolicy="no-referrer" />
                <h1 className="text-2.5xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                  Welcome back, <span className="glowing-name inline-block">{currentUser.name || currentUser.email.split('@')[0]}</span>!
                </h1>
              </div>
              
              <button
                onClick={handleInitiateAddTask}
                className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-550 hover:to-purple-550 active:scale-[0.96] text-white font-bold px-5 py-3 rounded-2xl text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-md shadow-indigo-500/20 group relative overflow-hidden shrink-0"
              >
                <PlusCircle className="w-4 h-4 animate-pulse" />
                <span>Create Task</span>
                <span className="absolute inset-0 w-1/2 h-full bg-white/10 skew-x-[-20deg] -translate-x-full group-hover:translate-x-[250%] transition-transform duration-1000 ease-out" />
              </button>
            </div>

            {/* Workplace Dynamic Tab Switcher */}
            <div className="bg-white/45 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200/60 dark:border-slate-800/80 p-1.5 sm:p-2.5 rounded-2xl sm:rounded-3xl shadow-lg max-w-4xl mx-auto flex flex-col sm:flex-row gap-2.5 justify-between">
              {[
                {
                  id: 'overview',
                  label: 'Workplace Overview',
                  desc: 'Productivity metrics & progress',
                  icon: Target,
                  colorClass: 'text-indigo-500',
                  activeBg: 'bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 border-indigo-200/40 dark:border-purple-900/30 text-indigo-700 dark:text-indigo-300',
                },
                {
                  id: 'tasks',
                  label: 'Main Task Board',
                  desc: 'Live cards, filters & checklists',
                  icon: CheckSquare,
                  colorClass: 'text-purple-500',
                  activeBg: 'bg-gradient-to-r from-purple-500/10 via-pink-500/5 to-purple-500/10 border-purple-200/40 dark:border-pink-900/30 text-purple-700 dark:text-purple-300',
                },
                {
                  id: 'timeline',
                  label: 'Activity Timeline',
                  desc: 'Log trails & chronological milestones',
                  icon: Clock,
                  colorClass: 'text-emerald-500',
                  activeBg: 'bg-gradient-to-r from-emerald-500/10 via-indigo-550/5 to-emerald-500/10 border-emerald-200/40 dark:border-indigo-900/30 text-emerald-700 dark:text-emerald-350',
                },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isActive = dashboardTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setDashboardTab(tab.id as any)}
                    className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all duration-300 cursor-pointer ease-out relative group overflow-hidden ${
                      isActive 
                        ? `${tab.activeBg} shadow-2xs font-extrabold`
                        : 'bg-white/30 hover:bg-white/90 dark:bg-slate-900/10 dark:hover:bg-slate-800/50 border-transparent text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl transition-all duration-250 ${
                      isActive 
                        ? 'bg-white dark:bg-slate-900 shadow-3xs scale-105' 
                        : 'bg-slate-100/50 dark:bg-slate-800/40 group-hover:scale-102 bg-white/50'
                    }`}>
                      <TabIcon className={`w-4.5 h-4.5 stroke-[2] ${
                        isActive ? tab.colorClass : 'text-slate-400 dark:text-slate-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-bold leading-none ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300 font-semibold'}`}>
                        {tab.label}
                      </p>
                      <p className="text-[10px] text-slate-405 dark:text-slate-500 font-medium truncate mt-1">
                        {tab.desc}
                      </p>
                    </div>

                    {isActive && (
                      <motion.div 
                        layoutId="activeTabGlow"
                        className="absolute left-0 top-0 bottom-0 w-[4px] bg-indigo-500 dark:bg-purple-500 rounded-full"
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Dynamics tab panels content frame */}
            <AnimatePresence mode="wait">
              <motion.div
                key={dashboardTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="space-y-8"
              >
                
                {/* TAB 1: WORKPLACE OVERVIEW */}
                {dashboardTab === 'overview' && (
                  <div className="space-y-8 animate-fadeIn">
                    {/* Left welcome section card & metrics split */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      
                      {/* Left greeting panel card */}
                      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-7.5 glass-card border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-lg relative overflow-hidden group transition-all duration-300">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-250/20 dark:bg-indigo-950/15 rounded-full filter blur-2xl group-hover:scale-135 transition-transform duration-500 pointer-events-none" />
                        
                        <div className="space-y-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-indigo-50/50 text-indigo-600 border border-indigo-200/10 dark:bg-indigo-955/40 dark:text-indigo-400 dark:border-indigo-900/30">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                            Workplace Momentum Active
                          </span>
                          
                          <div className="space-y-2.5">
                            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                              Your progression is looking consistent!
                            </h2>
                            <p className="text-slate-500 dark:text-slate-350 text-xs sm:text-sm max-w-xl font-medium leading-relaxed">
                              Focus on completing imminent targets, maintain your fast streaks, and consult the analytics charts below for dynamic productivity insights.
                            </p>
                          </div>
                        </div>

                        <div className="pt-6 flex flex-wrap gap-2.5">
                          <button
                            onClick={() => setDashboardTab('tasks')}
                            className="bg-indigo-600 hover:bg-indigo-550 active:scale-[0.96] text-white font-extrabold px-5 py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all duration-250 cursor-pointer shadow-md shadow-indigo-500/20"
                          >
                            Explore Tasks Board
                          </button>
                          
                          <button
                            onClick={handleInitiateAddTask}
                            className="bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-slate-705 border border-indigo-200 dark:border-slate-700 font-extrabold px-5 py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all duration-250 cursor-pointer active:scale-95 shadow-3xs"
                          >
                            + Quick Add item
                          </button>
                        </div>
                      </div>

                      {/* Right metrics section column */}
                      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
                        
                        {/* Metric 1: Productivity Score */}
                        <div 
                          onClick={() => setDashboardTab('tasks')}
                          className="glass-card border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-md flex flex-col justify-between transition-all duration-300 relative overflow-hidden group cursor-pointer hover:-translate-y-1 hover:border-indigo-500/35"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-605 dark:text-indigo-400 rounded-2xl border border-indigo-100/10 drop-shadow-[0_0_5px_rgba(99,102,241,0.3)] animate-pulse">
                              <Target className="w-5 h-5 text-indigo-505" />
                            </div>
                            <span className="text-[9px] font-bold font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">Live Rating</span>
                          </div>
                          <div className="mt-2 space-y-1">
                            <span className="text-[10px] font-medium text-slate-404 uppercase tracking-widest block font-mono">Productivity</span>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight drop-shadow-sm">{productivityScore}%</span>
                            </div>
                          </div>
                          <div className="mt-4 space-y-2">
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden p-0.5 border border-white/5">
                              <div 
                                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-505 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                                style={{ width: `${productivityScore}%` }}
                              />
                            </div>
                            <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-extrabold uppercase tracking-wider block truncate glow-text-indigo">
                              {productivityScore === 100 ? 'Perfect Score!' : productivityScore >= 70 ? 'Optimal pace' : 'Get tasks done'}
                            </span>
                          </div>
                        </div>

                        {/* Metric 2: Today's Tasks */}
                        <div 
                          onClick={() => setDashboardTab('tasks')}
                          className="glass-card border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-md flex flex-col justify-between transition-all duration-300 relative overflow-hidden group cursor-pointer hover:-translate-y-1 hover:border-indigo-500/35"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="p-2.5 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-2xl border border-sky-100/10 drop-shadow-[0_0_5px_rgba(56,189,248,0.3)]">
                              <Calendar className="w-5 h-5 text-sky-500" />
                            </div>
                            <span className="text-[9px] font-bold font-mono uppercase tracking-wider text-slate-404 dark:text-slate-500">Due Today</span>
                          </div>
                          <div className="mt-2 space-y-1">
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest block font-mono">Today's Goals</span>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight drop-shadow-sm">{todayTasksCount}</span>
                              <span className="text-xs text-slate-400 font-bold font-mono">total</span>
                            </div>
                          </div>
                          <div className="mt-4 border-t border-slate-100 dark:border-slate-800/40 pt-2 flex items-center justify-between">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Pending:</span>
                            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${todayPendingCount > 0 ? 'text-amber-600 bg-amber-500/10 dark:text-amber-450 drop-shadow-[0_0_5px_rgba(245,158,11,0.2)] animate-pulse' : 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-450'}`}>
                              {todayPendingCount} left
                            </span>
                          </div>
                        </div>

                        {/* Metric 3: Current Streak */}
                        <div 
                          onClick={() => setDashboardTab('tasks')}
                          className="glass-card border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-md flex flex-col justify-between transition-all duration-300 relative overflow-hidden group cursor-pointer hover:-translate-y-1 hover:border-indigo-500/35"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="p-2.5 bg-amber-50 dark:bg-amber-955/40 text-amber-600 dark:text-amber-450 rounded-2xl border border-amber-100/10 drop-shadow-[0_0_5px_rgba(245,158,11,0.4)]">
                              <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
                            </div>
                            <span className="text-[9px] font-bold font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">Fast Streak</span>
                          </div>
                          <div className="mt-2 space-y-1">
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest block font-mono">Streak count</span>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-black text-amber-500 tracking-tight drop-shadow-[0_0_12px_rgba(245,158,11,0.2)]">{currentStreak}</span>
                              <span className="text-xs text-slate-400 font-bold font-mono">days</span>
                            </div>
                          </div>
                          <div className="mt-4 border-t border-slate-100 dark:border-slate-800/40 pt-2 flex items-center justify-between">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Status:</span>
                            <span className="text-[9px] text-amber-600 dark:text-amber-450 font-black uppercase tracking-wider block truncate glow-text-gold">
                              {currentStreak > 0 ? 'Active Streak!' : 'Do 1 task!'}
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Integrated Analytics statistics component */}
                    <DashboardStats tasks={tasks} streak={currentStreak} />
                  </div>
                )}

                {/* TAB 2: MAIN TASK BOARD */}
                {dashboardTab === 'tasks' && (
                  <div className="space-y-8 animate-fadeIn">
                    
                    {/* Search, Filter, and Sort Controls Card */}
                    <div className="glass-card border border-white/60 dark:border-slate-805/80 shadow-md rounded-3xl p-5 sm:p-6 space-y-5">
                      
                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-indigo-100/30 pb-3">
                        <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-600 dark:text-slate-350 flex items-center gap-1.5">
                          <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                          Filter & Organizing Panel
                        </span>
                        <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-bold font-mono tracking-widest uppercase">Showing {processedTasks.length} of {tasks.length} tasks</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        
                        {/* Search tasks interactive box */}
                        <div className="w-full md:col-span-12 lg:col-span-5 relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Search className="w-4 h-4" />
                          </div>
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search tasks by title or details..."
                            className="block w-full pl-10 pr-4 py-3 bg-white/40 dark:bg-slate-900/60 backdrop-blur-md border border-slate-205 dark:border-slate-700/65 rounded-2xl text-slate-800 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-505/20 focus:border-indigo-500 transition-all duration-305"
                          />
                        </div>

                        {/* Filter buttons */}
                        <div className="w-full md:col-span-7 lg:col-span-4 flex gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                          {(['all', 'pending', 'completed'] as const).map((status) => {
                            const statusLabels = { all: 'All Tasks', pending: 'Pending', completed: 'Completed' };
                            const isActive = filterStatus === status;
                            return (
                              <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-4 py-2.5 text-[11px] font-bold rounded-xl uppercase tracking-wider transition-all duration-300 cursor-pointer ease-out active:scale-[0.96] border shrink-0 ${
                                  isActive 
                                    ? 'bg-indigo-600 dark:bg-indigo-800 text-white border-indigo-600 shadow-md font-black' 
                                    : 'bg-white dark:bg-slate-805 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-705 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-slate-750 shadow-3xs'
                                }`}
                              >
                                {statusLabels[status]}
                              </button>
                            );
                          })}
                        </div>

                        {/* Sort selector dropdown */}
                        <div className="w-full md:col-span-5 lg:col-span-3 flex items-center gap-2">
                          <div className="p-2.5 bg-white/50 backdrop-blur-sm rounded-xl text-slate-404 border border-white/40 shadow-3xs shrink-0">
                            <ArrowUpDown className="w-4 h-4 text-indigo-500" />
                          </div>
                          <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="block w-full bg-white dark:bg-slate-905 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white py-2.5 px-3 rounded-2xl text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-305 cursor-pointer"
                          >
                            <option value="dueDate" className="bg-white dark:bg-slate-905 text-slate-950 dark:text-white">Due Date (Earliest)</option>
                            <option value="priority" className="bg-white dark:bg-slate-905 text-slate-900 dark:text-white">Priority (Highest)</option>
                            <option value="createdAt" className="bg-white dark:bg-slate-905 text-slate-900 dark:text-white">Date Created (Newest)</option>
                          </select>
                        </div>

                      </div>

                      {/* Category Filter Pills Row (Horizontal Scrollable) */}
                      <div className="pt-3.5 flex flex-col gap-2.5 border-t border-slate-250 dark:border-slate-850">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-700 dark:text-slate-300">
                            Filter by Task Category
                          </span>
                          {filterCategory !== 'all' && (
                            <button
                              onClick={() => setFilterCategory('all')}
                              className="text-[10px] text-indigo-700 dark:text-indigo-400 font-extrabold uppercase tracking-wider hover:underline cursor-pointer"
                            >
                              Clear Category Filter
                            </button>
                          )}
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-indigo-150 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                          <button
                            onClick={() => setFilterCategory('all')}
                            className={`px-4 py-2 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all duration-200 shrink-0 cursor-pointer border ${
                              filterCategory === 'all'
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-100 dark:shadow-none shadow-sm'
                                : 'bg-slate-200/90 text-slate-900 dark:bg-slate-800 dark:text-slate-100 border-slate-350 dark:border-slate-700 hover:bg-slate-350 hover:text-indigo-700 dark:hover:bg-slate-705'
                            }`}
                          >
                            <span>All Categories</span>
                            <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[8px] font-black tracking-normal ${
                              filterCategory === 'all' 
                                ? 'bg-white/25 text-white' 
                                : tasks.length === 0 
                                  ? 'bg-rose-100 text-rose-800 border border-rose-300/40 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900/50'
                                  : 'bg-slate-350 text-slate-950 dark:bg-slate-700 dark:text-slate-200'
                            }`}>
                              {tasks.length}
                            </span>
                          </button>
                          {categories.map((cat) => {
                            const count = tasks.filter(t => t.category === cat).length;
                            const isActive = filterCategory === cat;
                            const isZero = count === 0;
                            
                            // Highly stylized, highly aesthetic color scheme per category with perfectly readable colors for both light and dark backgrounds!
                            const getCatColors = (c: string, active: boolean) => {
                              const normalized = c.toLowerCase().trim();
                              
                              if (active) {
                                switch (normalized) {
                                  case 'education': return 'bg-blue-600 text-white border-blue-600 shadow-blue-100 dark:shadow-none shadow-sm';
                                  case 'work': return 'bg-amber-600 text-white border-amber-600 shadow-amber-100 dark:shadow-none shadow-sm';
                                  case 'project': return 'bg-purple-600 text-white border-purple-600 shadow-purple-100 dark:shadow-none shadow-sm';
                                  case 'personal': return 'bg-pink-600 text-white border-pink-600 shadow-pink-100 dark:shadow-none shadow-sm';
                                  case 'health & fitness': return 'bg-emerald-605 text-white border-emerald-600 shadow-emerald-100 dark:shadow-none shadow-sm';
                                  case 'finance':
                                  case 'finace': return 'bg-teal-600 text-white border-teal-600 shadow-teal-100 dark:shadow-none shadow-sm';
                                  case 'shopping': return 'bg-sky-600 text-white border-sky-600 shadow-sky-100 dark:shadow-none shadow-sm';
                                  case 'home': return 'bg-orange-600 text-white border-orange-600 shadow-orange-100 dark:shadow-none shadow-sm';
                                  case 'events': return 'bg-rose-600 text-white border-rose-600 shadow-rose-100 dark:shadow-none shadow-sm';
                                  case 'goals': return 'bg-yellow-500 text-slate-950 border-yellow-500 shadow-yellow-100 dark:shadow-none shadow-sm';
                                  default: return 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-100 dark:shadow-none shadow-sm';
                                }
                              } else {
                                switch (normalized) {
                                  case 'education': return 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100 dark:bg-blue-950/25 dark:text-blue-200 dark:border-blue-900/50 dark:hover:bg-blue-950/40';
                                  case 'work': return 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 dark:bg-amber-950/25 dark:text-amber-200 dark:border-amber-900/50 dark:hover:bg-amber-950/40';
                                  case 'project': return 'bg-purple-50 text-purple-900 border-purple-300 hover:bg-purple-100 dark:bg-purple-950/25 dark:text-purple-200 dark:border-purple-900/50 dark:hover:bg-purple-950/40';
                                  case 'personal': return 'bg-pink-50 text-pink-900 border-pink-300 hover:bg-pink-100 dark:bg-pink-950/25 dark:text-pink-200 dark:border-pink-900/50 dark:hover:bg-pink-950/40';
                                  case 'health & fitness': return 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-950/25 dark:text-emerald-200 dark:border-emerald-900/50 dark:hover:bg-emerald-950/40';
                                  case 'finance':
                                  case 'finace': return 'bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100 dark:bg-teal-950/25 dark:text-teal-200 dark:border-teal-900/50 dark:hover:bg-teal-950/40';
                                  case 'shopping': return 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100 dark:bg-sky-950/25 dark:text-sky-200 dark:border-sky-900/50 dark:hover:bg-sky-950/40';
                                  case 'home': return 'bg-orange-50 text-orange-900 border-orange-300 hover:bg-orange-100 dark:bg-orange-950/25 dark:text-orange-200 dark:border-orange-900/50 dark:hover:bg-orange-950/40';
                                  case 'events': return 'bg-rose-50 text-rose-900 border-rose-300 hover:bg-rose-100 dark:bg-rose-950/25 dark:text-rose-200 dark:border-rose-900/50 dark:hover:bg-rose-950/40';
                                  case 'goals': return 'bg-yellow-50 text-yellow-950 border-yellow-305 hover:bg-yellow-105 dark:bg-yellow-950/25 dark:text-yellow-250 dark:border-yellow-905/50 dark:hover:bg-yellow-950/40';
                                  default: return 'bg-slate-200 text-slate-900 border-slate-300 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-105 dark:border-slate-700 dark:hover:bg-slate-700';
                                }
                              }
                            };

                            const getBadgeColors = (c: string, active: boolean, zeroCount: boolean) => {
                              const normalized = c.toLowerCase().trim();
                              
                              if (active) {
                                if (normalized === 'goals') return 'bg-black/15 text-slate-950';
                                return 'bg-white/25 text-white';
                              }
                              
                              if (zeroCount) {
                                // High visibility custom light/dark color for zero items badge so text is extremely legible
                                return 'bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400 border border-rose-200/40 dark:border-rose-900/30';
                              }

                              switch (normalized) {
                                case 'education': return 'bg-blue-200 text-blue-950 dark:bg-blue-900 dark:text-blue-100';
                                case 'work': return 'bg-amber-200 text-amber-950 dark:bg-amber-900 dark:text-amber-100';
                                case 'project': return 'bg-purple-200 text-purple-950 dark:bg-purple-900 dark:text-purple-100';
                                case 'personal': return 'bg-pink-200 text-pink-950 dark:bg-pink-900 dark:text-pink-100';
                                case 'health & fitness': return 'bg-emerald-200 text-emerald-950 dark:bg-emerald-900 dark:text-emerald-100';
                                case 'finance':
                                case 'finace': return 'bg-teal-200 text-teal-950 dark:bg-teal-900 dark:text-teal-100';
                                case 'shopping': return 'bg-sky-200 text-sky-950 dark:bg-sky-900 dark:text-sky-100';
                                case 'home': return 'bg-orange-200 text-orange-950 dark:bg-orange-900 dark:text-orange-100';
                                case 'events': return 'bg-rose-200 text-rose-950 dark:bg-rose-900 dark:text-rose-100';
                                case 'goals': return 'bg-yellow-205 text-yellow-950 dark:bg-yellow-900 dark:text-yellow-105';
                                default: return 'bg-slate-300 text-slate-950 dark:bg-slate-700 dark:text-slate-300';
                              }
                            };

                            const buttonColorClass = getCatColors(cat, isActive);
                            const badgeColorClass = getBadgeColors(cat, isActive, isZero);

                            return (
                              <button
                                key={cat}
                                onClick={() => setFilterCategory(cat)}
                                className={`px-4 py-2 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all duration-200 shrink-0 flex items-center gap-1.5 cursor-pointer border ${buttonColorClass}`}
                              >
                                <span>{cat.toLowerCase() === 'health & fitness' ? 'Health & Fitness' : cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                                <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-black tracking-normal transition-all duration-150 ${badgeColorClass}`}>
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Deadline Urgency Filter Pills Row */}
                      <div className="pt-3.5 flex flex-col gap-2.5 border-t border-slate-250 dark:border-slate-850">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-505 dark:text-slate-455">
                            Filter by Deadline Urgency
                          </span>
                          {filterDueAlert !== 'all' && (
                            <button
                              onClick={() => setFilterDueAlert('all')}
                              className="text-[10px] text-indigo-700 dark:text-indigo-400 font-extrabold uppercase tracking-wider hover:underline cursor-pointer"
                            >
                              Clear Urgency Filter
                            </button>
                          )}
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-indigo-150 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                          {[
                            { id: 'all', label: 'All Urgencies' },
                            { id: 'overdue', label: '🔴 Overdue' },
                            { id: 'today', label: '🟡 Due Today' },
                            { id: 'tomorrow', label: '🔵 Due Tomorrow' }
                          ].map((item) => {
                            const count = tasks.filter(t => {
                              if (t.status === 'completed') return false;
                              const today = (() => {
                                const d = new Date();
                                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                              })();
                              
                              const tom = new Date();
                              tom.setDate(tom.getDate() + 1);
                              const tomStr = `${tom.getFullYear()}-${String(tom.getMonth() + 1).padStart(2, '0')}-${String(tom.getDate()).padStart(2, '0')}`;
                              
                              if (item.id === 'overdue') return t.dueDate < today;
                              if (item.id === 'today') return t.dueDate === today;
                              if (item.id === 'tomorrow') return t.dueDate === tomStr;
                              return true;
                            }).length;
                            
                            const isActive = filterDueAlert === item.id;
                            const activeColorStyles = {
                              all: 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-black',
                              overdue: 'bg-rose-600 text-white border-rose-600 shadow-sm font-black',
                              today: 'bg-amber-500 text-slate-905 border-amber-500 shadow-sm font-black dark:text-white',
                              tomorrow: 'bg-sky-600 text-white border-sky-600 shadow-sm font-black'
                            };
                            const activeStyle = isActive 
                              ? activeColorStyles[item.id as keyof typeof activeColorStyles] 
                              : 'bg-slate-100 dark:bg-slate-805 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-705 hover:text-indigo-605 hover:bg-slate-200 dark:hover:bg-slate-700/80';
                            
                            return (
                              <button
                                key={item.id}
                                onClick={() => setFilterDueAlert(item.id as any)}
                                className={`px-4 py-2 text-[10px] font-extrabold rounded-xl uppercase tracking-wider transition-all duration-200 shrink-0 flex items-center gap-1.5 cursor-pointer border ${activeStyle}`}
                              >
                                <span className="font-sans font-bold">{item.label}</span>
                                {item.id !== 'all' && (
                                  <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-black tracking-normal ${
                                    isActive ? 'bg-black/15 text-current' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}>
                                    {count}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Task Card Grid Section */}
                    <div className="space-y-5 animate-fadeIn">
                      
                      {/* Grid Header */}
                      <div className="flex items-center gap-2 text-slate-805 dark:text-white font-sans font-extrabold text-lg tracking-tight">
                        <CheckSquare className="w-5.5 h-5.5 text-indigo-500" />
                        <h2>Active Workspace Cards</h2>
                        <span className={`text-[10px] font-black font-mono border px-2.5 py-0.5 rounded-full uppercase tracking-wider transition-all duration-200 ${
                          processedTasks.length === 0
                            ? 'bg-rose-100 border-rose-300 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900/50 dark:text-rose-400'
                            : 'bg-indigo-100 border-indigo-200 text-indigo-900 dark:bg-indigo-950/40 dark:border-indigo-805/50 dark:text-indigo-300'
                        }`}>
                          {processedTasks.length} items found
                        </span>
                      </div>

                      {processedTasks.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <AnimatePresence mode="popLayout">
                            {processedTasks.map((task) => (
                              <TaskCard
                                key={task.id}
                                task={task}
                                onEdit={handleInitiateEdit}
                                onDelete={handleDeleteTask}
                                onToggleStatus={handleToggleTaskStatus}
                              />
                            ))}
                          </AnimatePresence>
                        </div>
                      ) : tasks.length === 0 ? (
                        /* Empty state illustration */
                        <div className="glass-card border border-slate-200 dark:border-slate-800 rounded-3xl p-10 sm:p-14 text-center max-w-xl mx-auto space-y-6 shadow-2xl relative overflow-hidden">
                          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-505/10 dark:bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

                          <motion.div 
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="mx-auto w-20 h-20 bg-gradient-to-tr from-indigo-550/15 to-purple-550/15 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-3xl flex items-center justify-center shadow-lg relative"
                          >
                            <div className="absolute inset-0 rounded-3xl bg-indigo-505/5 animate-pulse" />
                            <Sparkles className="w-10 h-10 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)] animate-pulse" />
                          </motion.div>

                          <div className="space-y-3">
                            <h3 className="font-sans font-black text-slate-905 dark:text-white text-xl sm:text-2xl leading-tight tracking-tight">
                              🚀 Start your productivity journey!
                            </h3>
                            <p className="text-slate-500 dark:text-slate-350 text-sm sm:text-base max-w-md mx-auto leading-relaxed font-semibold">
                              No tasks yet.<br />
                              Create your first task and build your streak 🔥
                            </p>
                          </div>

                          <div className="pt-2">
                            <button
                              onClick={handleInitiateAddTask}
                              className="group relative inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-bold text-xs uppercase tracking-wider py-4 px-8 rounded-2xl shadow-xl shadow-indigo-505/20 transition-all duration-200 cursor-pointer overflow-hidden pb-4"
                            >
                              <PlusCircle className="w-4 h-4" />
                              <span>Create First Task</span>
                              <span className="absolute inset-0 w-1/2 h-full bg-white/10 skew-x-[-20deg] -translate-x-full group-hover:translate-x-[250%] transition-transform duration-1000 ease-out" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Filter active mismatch state */
                        <div className="glass-card border border-slate-205 dark:border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4 shadow-xl">
                          <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-indigo-50 to-indigo-100/40 border border-indigo-100/20 text-indigo-500 rounded-2xl flex items-center justify-center dark:from-slate-850 dark:to-slate-850 dark:border-slate-705">
                            <FolderOpen className="w-8 h-8 stroke-[1.8]" />
                          </div>
                          <div className="space-y-1.5">
                            <h3 className="font-sans font-bold text-slate-905 dark:text-white text-lg tracking-tight">
                              No Matching Tasks Found
                            </h3>
                            <p className="text-slate-550 dark:text-slate-300 text-sm max-w-md mx-auto leading-relaxed font-medium">
                              We could not find any active task matching your urgency, category, or search query. Try resetting your active filters.
                            </p>
                          </div>
                          <div className="pt-2">
                            <button
                              onClick={() => {
                                setFilterStatus('all');
                                setFilterCategory('all');
                                setFilterDueAlert('all');
                                setSearchQuery('');
                              }}
                              className="bg-indigo-600 hover:bg-indigo-505 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-2xl shadow-md border border-indigo-200/25 transition-all duration-150 cursor-pointer inline-flex items-center gap-1.5 active:scale-95 glow-indigo"
                            >
                              <span>Reset Active Filters</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: ACTIVITY TIMELINE */}
                {dashboardTab === 'timeline' && (
                  <div className="space-y-6">
                    <div className="glass-card border border-slate-220 dark:border-slate-800 shadow-xl rounded-3xl p-6 sm:p-8 space-y-6 animate-fadeIn">
                      <div className="border-b border-indigo-100/35 dark:border-slate-800 pb-4 flex justify-between items-center flex-wrap gap-3">
                        <div>
                          <h3 className="font-sans font-black text-slate-900 dark:text-white text-lg flex items-center gap-2">
                            <Clock className="w-5.5 h-5.5 text-indigo-500 animate-spin-slow" />
                            <span>Interactive Timeline Trail</span>
                          </h3>
                          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-sans font-medium">
                            Chronological history of registered milestones, ordered from newest to oldest.
                          </p>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100/20 px-3.5 py-1.5 rounded-full uppercase tracking-wider">
                          {tasks.length} Auditable nodes
                        </span>
                      </div>

                      {tasks.length > 0 ? (
                        <div className="relative border-l-2 border-indigo-100/50 dark:border-slate-800 ml-4.5 pl-6 sm:pl-8 space-y-8 py-3">
                          {tasks.slice().reverse().map((task, idx) => {
                            const isCompleted = task.status === 'completed';
                            const isHigh = task.priority === 'high';
                            const isMed = task.priority === 'medium';
                            
                            return (
                              <div
                                key={task.id}
                                className="relative group pr-2 animate-fadeIn"
                              >
                                <span className={`absolute -left-[35px] top-1.5 flex h-6 w-6 items-center justify-center rounded-full border bg-white dark:bg-slate-900 transition-all duration-200 group-hover:scale-120 ${
                                  isCompleted 
                                    ? 'border-emerald-500 text-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' 
                                    : isHigh 
                                      ? 'border-rose-500 text-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]'
                                      : isMed 
                                        ? 'border-amber-500 text-amber-500'
                                        : 'border-slate-300 dark:border-slate-700 text-slate-404'
                                }`}>
                                  <span className={`h-2.5 w-2.5 rounded-full ${
                                    isCompleted ? 'bg-emerald-500' : isHigh ? 'bg-rose-500' : isMed ? 'bg-amber-500' : 'bg-slate-440'
                                  }`} />
                                </span>

                                <div className="glass-card hover:bg-white/95 dark:hover:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 hover:border-indigo-400/30 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs">
                                  <div className="space-y-1.5 min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h4 className={`text-sm font-bold text-slate-900 dark:text-white truncate ${isCompleted ? 'line-through text-slate-400 dark:text-slate-500 font-normal' : ''}`}>
                                        {task.title}
                                      </h4>
                                      <span className={`text-[8.5px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider font-mono ${
                                        isCompleted 
                                          ? 'bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                                          : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                                      }`}>
                                        {task.status}
                                      </span>
                                      {task.category && (
                                        <span className="text-[8.5px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider font-mono bg-slate-100 dark:bg-slate-800 text-slate-655 dark:text-slate-300">
                                          {task.category}
                                        </span>
                                      )}
                                      <span className={`text-[8.5px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-widest font-mono border ${
                                        isHigh 
                                          ? 'border-rose-500/25 text-rose-500 bg-rose-50/20' 
                                          : isMed 
                                            ? 'border-amber-500/25 text-amber-505 bg-amber-50/20' 
                                            : 'border-emerald-500/25 text-emerald-505 bg-emerald-50/20'
                                      }`}>
                                        {task.priority}
                                      </span>
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed">
                                      {task.description || <span className="italic opacity-60">No task description entered for timeline tracking.</span>}
                                    </p>
                                  </div>

                                  <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-1 shrink-0 font-mono text-[10.5px]">
                                    <span className="text-slate-400 dark:text-slate-400">Target Deadline</span>
                                    <span className={`font-black ${isCompleted ? 'text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-205'}`}>{task.dueDate}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-12 text-center text-slate-505">
                          <FolderOpen className="w-12 h-12 stroke-[1.5] mx-auto text-slate-350 dark:text-slate-700 mb-3" />
                          <p className="text-sm font-semibold">No Timeline Streams Available</p>
                          <p className="text-xs text-slate-400 mt-1">Timelines populate as you construct task checklists.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
              </motion.div>
            </AnimatePresence>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen app-gradient-bg text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 relative overflow-hidden flex flex-col justify-between">
      
      {/* HUD Notification Toast Center (Dynamic absolute overlays with layout animation) */}
      <div className="fixed top-20 right-4 z-[9999] flex flex-col gap-2.5 max-w-[340px] pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, x: 0, scale: 1, y: 0 }}
              exit={{ opacity: 0, x: 50, scale: 0.8 }}
              className="pointer-events-auto bg-slate-900/95 dark:bg-slate-950/95 text-white dark:text-purple-100 border border-slate-700/50 dark:border-purple-500/30 backdrop-blur-xl px-4 py-3 rounded-xl shadow-[0_10px_35px_-5px_rgba(168,85,247,0.25)] flex items-center justify-between gap-4 text-xs font-bold"
            >
              <span className="flex items-center gap-1.5">{toast.message}</span>
              <button 
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-white/50 hover:text-white cursor-pointer ml-1 p-0.5"
              >
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Premium Floating Blurred Ambient Glow shapes */}
      <div className="absolute -top-[10%] -left-[10%] w-[600px] h-[600px] bg-indigo-300/30 rounded-full premium-blur-circle animate-float-1" />
      <div className="absolute -bottom-[10%] -right-[10%] w-[700px] h-[700px] bg-purple-300/25 rounded-full premium-blur-circle animate-float-2" />
      <div className="absolute top-[35%] left-[20%] w-[400px] h-[400px] bg-sky-200/35 rounded-full premium-blur-circle animate-float-3" />
      <div className="absolute top-[15%] right-[25%] w-[350px] h-[350px] bg-indigo-200/25 rounded-full premium-blur-circle animate-float-1" />

      <Navbar 
        currentUser={currentUser} 
        currentView={currentView} 
        onNavigate={navigateTo} 
        onLogout={handleLogout} 
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={handleToggleSound}
      />
      
      {/* Dynamic Render Frame with beautiful wait state page load slide up transitions */}
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
          >
            {renderViewContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Task Creation & Editing Modal Overlay Dialog */}
      <AnimatePresence>
        {isTaskFormModalOpen && currentUser && (
          <TaskFormView
            taskToEdit={taskToEdit}
            onSave={handleSaveTask}
            categories={categories}
            onAddCategory={handleAddCategory}
            onCancel={() => {
              setTaskToEdit(null);
              setIsTaskFormModalOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
