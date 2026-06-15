/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, ViewType, Task } from '../types';
import { 
  CheckSquare, 
  LogOut, 
  User as UserIcon, 
  Menu, 
  X, 
  PlusCircle, 
  Sun, 
  Moon, 
  Volume2, 
  VolumeX,
  Bell,
  Mail,
  Zap,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentUser: User | null;
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
}

export default function Navbar({ 
  currentUser, 
  currentView, 
  onNavigate, 
  onLogout,
  isDarkMode,
  onToggleDarkMode,
  isSoundEnabled,
  onToggleSound
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bellDropdownOpen, setBellDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  
  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setBellDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getTasksFromStorage = (): Task[] => {
    if (!currentUser) return [];
    try {
      const data = localStorage.getItem('task_manager_tasks');
      if (data) {
        const parsed = JSON.parse(data) as Task[];
        return parsed.filter(t => t.userId === currentUser.id);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  };

  const tasks = getTasksFromStorage();
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasks = pendingTasks.filter(t => t.dueDate < todayStr);
  const dueTodayTasks = pendingTasks.filter(t => t.dueDate === todayStr);
  const unreadCount = overdueTasks.length + dueTodayTasks.length;

  const handleNav = (view: ViewType) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setBellDropdownOpen(false);
    setUserDropdownOpen(false);
  };

  return (
    <nav className="glass-nav sticky top-0 z-50 border-b border-indigo-100/20 dark:border-purple-500/20 shadow-xs dark:shadow-[0_1px_15px_rgba(168,85,247,0.12)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and App Brand Title */}
          <div className="flex items-center cursor-pointer group" onClick={() => handleNav(currentUser ? 'dashboard' : 'home')}>
            <div className="flex-shrink-0 flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
              <div className="p-2.5 bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-600 text-white rounded-xl shadow-md shadow-indigo-100/50 dark:shadow-purple-900/40 group-hover:scale-105 transition-transform duration-200">
                <CheckSquare className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="font-sans font-extrabold text-xl tracking-tight text-slate-900 dark:text-white transition-colors duration-200">
                Task <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent font-black drop-shadow-[0_0_12px_rgba(168,85,247,0.35)]">Manager</span>
              </span>
            </div>
            
            {/* Desktop Navigation Links */}
            {currentUser && (
              <div className="hidden md:ml-10 md:flex md:space-x-1.5">
                <button
                  onClick={() => handleNav('dashboard')}
                  className={`relative px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                    currentView === 'dashboard'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => handleNav('profile')}
                  className={`relative px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                    currentView === 'profile'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800'
                  }`}
                >
                  My Profile
                </button>
              </div>
            )}
          </div>

          {/* Right actions (Desktop) */}
          <div className="hidden md:flex md:items-center md:gap-3">
            {/* Premium Sound Toggle Button */}
            <button
              onClick={onToggleSound}
              className="p-2.5 bg-white/50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-200 border border-white/50 dark:border-slate-700 rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer hover:bg-white/90 dark:hover:bg-slate-705 hover:scale-105 active:scale-95 shadow-3xs"
              title={isSoundEnabled ? "Mute Tasks audio feedback" : "Unmute Tasks audio feedback"}
            >
              {isSoundEnabled ? <Volume2 className="w-4.5 h-4.5 text-indigo-500 animate-pulse" /> : <VolumeX className="w-4.5 h-4.5 text-slate-400" />}
            </button>

            {/* Premium Theme Toggle Button */}
            <button
              onClick={onToggleDarkMode}
              className="p-2.5 bg-white/50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-200 border border-white/50 dark:border-slate-700 rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer hover:bg-white/90 dark:hover:bg-slate-705 hover:scale-105 active:scale-95 shadow-3xs"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-indigo-600" />}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-3.5">
                {/* 1. Quick Add trigger (opens TaskFormView Modal) */}
                <button
                  onClick={() => handleNav('add-task')}
                  className="hidden md:flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-md shadow-indigo-200/50 glow-indigo hover:-translate-y-0.5 active:translate-y-px"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Task
                </button>

                <div className="h-6 w-px bg-slate-205/60 dark:bg-slate-805 mx-1 hidden sm:block"></div>

                {/* 2. Interactive Notification Bell */}
                <div className="relative" ref={bellRef}>
                  <button
                    onClick={() => {
                      setBellDropdownOpen(!bellDropdownOpen);
                      setUserDropdownOpen(false);
                    }}
                    className={`p-2.5 rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer border relative ${
                      bellDropdownOpen
                        ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 border-indigo-200 dark:border-indigo-900/40 shadow-xs'
                        : 'bg-white/50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-200 border-white/50 dark:border-slate-705 hover:bg-white/90 dark:hover:bg-slate-705'
                    }`}
                  >
                    <Bell className={`w-4.5 h-4.5 ${unreadCount > 0 ? 'animate-bounce text-indigo-600 dark:text-indigo-400' : ''}`} />
                    
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 items-center justify-center text-[8px] font-black text-white font-mono leading-none">
                          {unreadCount}
                        </span>
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown Panel */}
                  <AnimatePresence>
                    {bellDropdownOpen && (
                      <div className="absolute right-0 mt-2.5 w-[310px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-3 text-slate-800 dark:text-white z-55 animate-fadeIn">
                        <div className="px-4 pb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
                            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-slate-400">Notifications</span>
                          </div>
                          {unreadCount > 0 && (
                            <span className="text-[8.5px] font-black uppercase font-mono px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400">
                              {unreadCount} Actions Required
                            </span>
                          )}
                        </div>

                        <div className="max-h-[260px] overflow-y-auto px-1 py-1.5 space-y-1">
                          {overdueTasks.length > 0 && (
                            <div className="p-2 bg-rose-500/5 rounded-xl border border-rose-500/10 mx-2">
                              <span className="text-[8px] font-mono font-black text-rose-500 uppercase tracking-widest block mb-1">⏰ Overdue Targets</span>
                              <div className="space-y-1">
                                {overdueTasks.slice(0, 3).map(task => (
                                  <div key={task.id} className="text-[10.5px] font-semibold text-slate-800 dark:text-slate-300 flex items-center gap-1">
                                    <span className="text-rose-500">•</span>
                                    <span className="truncate flex-1">{task.title}</span>
                                    <span className="text-[8px] font-mono font-bold text-rose-400 ml-auto shrink-0">{task.dueDate}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {dueTodayTasks.length > 0 && (
                            <div className="p-2 bg-indigo-500/5 rounded-xl border border-indigo-500/10 mx-2 mt-1">
                              <span className="text-[8px] font-mono font-black text-indigo-500 uppercase tracking-widest block mb-1">⚡ Crushing Today</span>
                              <div className="space-y-1">
                                {dueTodayTasks.slice(0, 3).map(task => (
                                  <div key={task.id} className="text-[10.5px] font-semibold text-slate-800 dark:text-slate-300 flex items-center gap-1">
                                    <span className="text-indigo-400">•</span>
                                    <span className="truncate flex-1">{task.title}</span>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 ml-auto shrink-5">Today</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {unreadCount === 0 ? (
                            <div className="p-6 text-center text-slate-400 dark:text-slate-500">
                              <Sparkles className="w-8 h-8 mx-auto text-amber-400 animate-pulse mb-2" />
                              <p className="text-[11.5px] font-black text-slate-800 dark:text-slate-300">Perfect Slate Achieved</p>
                              <p className="text-[9.5px] text-slate-400 dark:text-slate-400 mt-1">Ready for rest or fresh goals.</p>
                            </div>
                          ) : null}
                        </div>

                        <div className="px-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button
                            onClick={() => handleNav('dashboard')}
                            className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-705 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1"
                          >
                            Explore Workspace <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 3. Dropdown Menu for User and Auth */}
                <div className="relative" ref={userRef}>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setBellDropdownOpen(false);
                    }}
                    className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl transition-all duration-300 border cursor-pointer select-none ${
                      userDropdownOpen
                        ? 'bg-indigo-50 dark:bg-slate-800 border-indigo-200 dark:border-indigo-900/40 shadow-xs'
                        : 'bg-white/50 dark:bg-slate-800/80 border-white/50 dark:border-slate-750 hover:bg-white/90 dark:hover:bg-slate-705'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 text-white font-bold flex items-center justify-center text-xs shadow-md shadow-indigo-100/50">
                      {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div className="hidden lg:flex flex-col items-start leading-none text-left">
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono">Workspace</span>
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-0.5 truncate max-w-[95px]">{currentUser.name}</span>
                    </div>
                  </button>

                  {/* Profile Hover Dropdown Panel */}
                  <AnimatePresence>
                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2.5 w-[240px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-3.5 text-slate-800 dark:text-white z-55 animate-fadeIn">
                        {/* Profile header banner */}
                        <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                          <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">Active Operator</p>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate mt-0.5">{currentUser.name}</p>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-450 dark:text-slate-400 font-semibold truncate mt-1">
                            <Mail className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{currentUser.email}</span>
                          </div>
                        </div>

                        {/* Interactive operations links */}
                        <div className="px-1.5 py-2 space-y-1">
                          <button
                            onClick={() => handleNav('profile')}
                            className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all text-xs font-bold font-mono tracking-wide text-slate-750 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                          >
                            <UserIcon className="w-4 h-4 text-indigo-500" />
                            <span>My Profile details</span>
                          </button>

                          <button
                            onClick={() => {
                              onToggleSound();
                              setUserDropdownOpen(false);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-all text-xs font-bold font-mono tracking-wide text-slate-755 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                          >
                            {isSoundEnabled ? (
                              <>
                                <Volume2 className="w-4 h-4 text-indigo-500 animate-pulse" />
                                <span>Mute sound effects</span>
                              </>
                            ) : (
                              <>
                                <VolumeX className="w-4 h-4 text-slate-400" />
                                <span>Unmute sound effects</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Dropdown footer buttons */}
                        <div className="px-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              onLogout();
                            }}
                            className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Log out Workspace</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleNav('login')}
                  className="text-slate-700 hover:text-indigo-600 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer hover:bg-white/60 rounded-xl"
                >
                  Login
                </button>
                <button
                  onClick={() => handleNav('signup')}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-350 cursor-pointer shadow-md shadow-indigo-100 hover:-translate-y-0.5 active:translate-y-px"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Toggle Mobile Menu Button & Mobile Theme Switcher */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onToggleDarkMode}
              className="p-2 bg-white/50 dark:bg-slate-800 text-slate-500 dark:text-slate-200 border border-white/50 dark:border-slate-700 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer shadow-3xs"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-white/80 border border-transparent hover:border-indigo-100/30 transition-all duration-205 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100/60 bg-white/80 backdrop-blur-lg px-4 pt-3 pb-5 space-y-2 shadow-lg">
          {currentUser ? (
            <>
              <div className="px-3 py-2 bg-slate-50 rounded-lg flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-700 font-extrabold rounded-full flex items-center justify-center text-sm">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-sans font-bold text-slate-900 text-sm leading-tight">{currentUser.name}</div>
                  <div className="text-slate-500 text-xs truncate max-w-[200px]">{currentUser.email}</div>
                </div>
              </div>
              <button
                onClick={() => handleNav('dashboard')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                  currentView === 'dashboard' ? 'bg-indigo-50 text-indigo-700 dark:bg-slate-800 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => handleNav('add-task')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800/30 transition-all duration-150 flex items-center gap-1.5`}
              >
                <PlusCircle className="w-4 h-4" />
                Add New Task
              </button>
              <button
                onClick={() => handleNav('profile')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                  currentView === 'profile' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                My Profile
              </button>
              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={onLogout}
                  className="w-full text-left px-3 py-2.5 text-rose-600 hover:bg-rose-50 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => handleNav('login')}
                className="w-full py-2.5 text-center text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold transition-colors duration-150"
              >
                Login
              </button>
              <button
                onClick={() => handleNav('signup')}
                className="w-full py-2.5 text-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors duration-150"
              >
                Sign Up
              </button>
            </div>
          )}
          
          {/* Mobile bottom theme toggle separator */}
          <div className="pt-3 mt-2 border-t border-slate-100/65 dark:border-slate-800/60 flex items-center justify-between px-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Appearance Mode</span>
            <button
              onClick={onToggleDarkMode}
              className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-700 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer transition-all duration-200"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
