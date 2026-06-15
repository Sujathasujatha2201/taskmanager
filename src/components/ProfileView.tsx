/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Task } from '../types';
import { User as UserIcon, Mail, ShieldAlert, Database, LogOut, KeyRound, Award, Flame, Zap, Crown, Lock, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ProfileViewProps {
  currentUser: User;
  onLogout: () => void;
  tasks: Task[];
  onResetTasks: () => void;
  streak?: number;
}

export default function ProfileView({ currentUser, onLogout, tasks, onResetTasks, streak = 0 }: ProfileViewProps) {
  const [resetConfirmed, setResetConfirmed] = useState(false);

  const handleReset = () => {
    onResetTasks();
    setResetConfirmed(true);
    setTimeout(() => {
      setResetConfirmed(false);
    }, 2500);
  };

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = total - completed;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8 relative">
      
      {/* Background blobs */}
      <div className="absolute top-[10%] left-[-15%] w-[45%] h-[45%] bg-indigo-200/35 rounded-full filter blur-[100px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-[5%] right-[-15%] w-[45%] h-[45%] bg-purple-200/35 rounded-full filter blur-[100px] pointer-events-none animate-float-2" />

      {/* Header card with user statistics */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card border border-white/60 shadow-xl shadow-indigo-100/20 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 relative z-10"
      >
        {/* Elegant Avatar */}
        <div className="w-18 h-18 bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 shrink-0">
          <UserIcon className="w-9 h-9 stroke-[2]" />
        </div>

        <div className="flex-1 text-center sm:text-left min-w-0 space-y-1">
          <span className="text-[10px] font-bold font-mono tracking-widest text-indigo-600 uppercase bg-indigo-50/50 px-2.5 py-1 rounded-md border border-indigo-100/10">Interactive Workspace profile</span>
          <h1 className="text-2.5xl font-extrabold text-slate-900 tracking-tight mt-1">{currentUser.name}</h1>
          
          <div className="flex items-center justify-center sm:justify-start gap-1 text-[#64748b] text-[10px] w-fit bg-slate-50 border border-slate-100 rounded-lg font-mono tracking-wide mx-auto sm:mx-0 truncate max-w-full">
            <span className="text-slate-400 font-bold uppercase pr-1.5 select-none border-r border-slate-200 mr-2 py-1 px-2 bg-white rounded-l-lg">User UUID</span>
            <span className="py-1 px-2 select-all font-semibold font-mono">{currentUser.id}</span>
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={onLogout}
          className="flex items-center gap-2 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-600 border border-slate-200 hover:border-rose-100 font-bold px-5 py-3 rounded-2xl text-xs uppercase tracking-wider transition-all duration-150 active:scale-95 cursor-pointer shadow-3xs"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout Session</span>
        </button>

      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        
        {/* Credentials detail block */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card shadow-xs rounded-3xl p-6 space-y-5 border border-white/60"
        >
          <h3 className="font-sans font-extrabold text-slate-900 border-b border-indigo-100/30 pb-3.5 flex items-center gap-2 text-base tracking-tight">
            <KeyRound className="w-5 h-5 text-indigo-600" />
            <span>Account Parameters</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <span className="block text-slate-400 text-[10px] font-bold font-mono uppercase tracking-wider">Full Name</span>
              <div className="flex items-center gap-2.5 p-3.5 bg-white/70 border border-slate-100 rounded-xl text-slate-800 shadow-3xs">
                <UserIcon className="w-4 h-4 text-slate-400" />
                <span className="font-bold">{currentUser.name}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-slate-400 text-[10px] font-bold font-mono uppercase tracking-wider">Registered Email</span>
              <div className="flex items-center gap-2.5 p-3.5 bg-white/70 border border-slate-100 rounded-xl text-slate-800 shadow-3xs">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="font-semibold font-mono text-slate-600">{currentUser.email}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Database diagnostic / System block */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card shadow-xs rounded-3xl p-6 border border-white/60 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <h3 className="font-sans font-extrabold text-slate-900 border-b border-indigo-100/30 pb-3.5 flex items-center gap-2 text-base tracking-tight">
              <Database className="w-5 h-5 text-indigo-600" />
              <span>Workspace Diagnostics</span>
            </h3>

            <p className="text-slate-500 text-xs leading-relaxed font-normal">
              This task manager commits checklists, completed states, and due-dates directly to secure HTML client browser LocalStorage registers. Run a database check or wipe variables to return demo presets at any time.
            </p>

            <div className="grid grid-cols-3 gap-1 bg-white/60 border border-slate-100 p-3 rounded-2xl text-center font-mono">
              <div>
                <span className="block text-[9px] uppercase text-slate-400 font-bold tracking-wider">Total</span>
                <span className="text-lg font-extrabold text-slate-900">{total}</span>
              </div>
              <div className="border-x border-slate-200">
                <span className="block text-[9px] uppercase text-slate-400 font-bold tracking-wider">Pending</span>
                <span className="text-lg font-extrabold text-amber-600">{pending}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase text-slate-400 font-bold tracking-wider">Done</span>
                <span className="text-lg font-extrabold text-emerald-600">{completed}</span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleReset}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer shadow-3xs hover:scale-[1.01] active:scale-[0.98] ${
                resetConfirmed
                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-100/50'
                  : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50/60'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{resetConfirmed ? 'Sample Workspace Restored!' : 'Reset Demo Sample Data'}</span>
            </button>
            <p className="text-[10px] text-slate-400 text-center mt-2 italic font-sans">
              Re-populates initial sample tasks instantly.
            </p>
          </div>

        </motion.div>

      </div>

      {/* Achievements and Badges Block */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card shadow-xl rounded-3xl p-6 sm:p-8 border border-white/60 dark:border-slate-800/60 relative z-10 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-indigo-100/30 dark:border-slate-800/40 pb-4 gap-2">
          <div className="space-y-1">
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white flex items-center gap-2 text-base tracking-tight">
              <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <span>Badges & Achievements</span>
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-normal">
              Earn premium recognition as you optimize your workflows.
            </p>
          </div>
          <div className="bg-gradient-to-r from-indigo-50 to-indigo-100/40 dark:from-slate-900 dark:to-slate-800/60 border border-indigo-200/25 dark:border-slate-750 px-3.5 py-1.5 rounded-2xl text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0 select-none">
            🏆 {(() => {
              const uCount = [
                completed >= 1,
                streak >= 3,
                completed >= 10,
                completed >= 20
              ].filter(Boolean).length;
              return `${uCount} / 4`;
            })()} UNLOCKED
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              id: 'beginner',
              title: 'Beginner',
              description: 'Start of a legend',
              requirement: 'Complete at least 1 task',
              unlocked: completed >= 1,
              icon: Award,
              color: 'from-emerald-450 to-teal-500',
              shadowColor: 'rgba(16,185,129,0.3)',
              textGlow: 'text-emerald-500 dark:text-emerald-450',
              unlockedText: 'Unlocked! You completed your first goal.'
            },
            {
              id: 'consistent',
              title: 'Consistent',
              description: 'Momentum Builder',
              requirement: 'Maintain a 3-day streak',
              unlocked: streak >= 3,
              icon: Flame,
              color: 'from-amber-400 to-orange-500',
              shadowColor: 'rgba(245,158,11,0.35)',
              textGlow: 'text-amber-500 dark:text-amber-400',
              unlockedText: 'Unlocked! Dynamic momentum active.'
            },
            {
              id: 'pro-user',
              title: 'Pro User',
              description: 'High Achiever',
              requirement: 'Complete 10 tasks in total',
              unlocked: completed >= 10,
              icon: Zap,
              color: 'from-indigo-400 to-purple-600',
              shadowColor: 'rgba(99,102,241,0.3)',
              textGlow: 'text-indigo-500 dark:text-indigo-400',
              unlockedText: 'Unlocked! High performance delivery!'
            },
            {
              id: 'task-master',
              title: 'Task Master',
              description: 'Productivity Legend',
              requirement: 'Complete 20+ tasks in total',
              unlocked: completed >= 20,
              icon: Crown,
              color: 'from-yellow-400 via-amber-500 to-yellow-650',
              shadowColor: 'rgba(234,179,8,0.35)',
              textGlow: 'text-yellow-600 dark:text-yellow-400',
              unlockedText: 'Unlocked! Absolute peak mastermind!'
            }
          ].map((badge) => {
            const BadgeIcon = badge.icon;
            
            return (
              <div key={badge.id} className="relative group">
                <motion.div 
                  whileHover={badge.unlocked ? { 
                    y: -5,
                    scale: 1.03,
                  } : { 
                    y: -2,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  style={{
                    boxShadow: badge.unlocked ? `0 15px 30px -10px ${badge.shadowColor}` : 'none',
                    borderColor: badge.unlocked ? 'rgba(99, 102, 241, 0.25)' : 'rgba(226, 232, 240, 0.4)'
                  }}
                  className={`h-full border rounded-3xl p-5 flex flex-col items-center text-center justify-between gap-4 transition-all duration-300 relative overflow-hidden backdrop-blur-md ${
                    badge.unlocked 
                      ? 'bg-gradient-to-b from-white to-slate-50/25 dark:from-slate-900/90 dark:to-slate-950/40 border-slate-250/85 dark:border-slate-800 shadow-3xs' 
                      : 'bg-white/40 dark:bg-slate-950/10 opacity-55 border-slate-100 dark:border-slate-800/40'
                  }`}
                >
                  {/* Glowing background halo if unlocked */}
                  {badge.unlocked && (
                    <div 
                      className={`absolute inset-0 bg-gradient-to-b ${badge.color} opacity-[0.035] dark:opacity-[0.06] transition-opacity duration-300 pointer-events-none`} 
                    />
                  )}

                  {/* Badge Icon Wrapper */}
                  <div className="relative">
                    {badge.unlocked ? (
                      <motion.div 
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: badge.id === 'consistent' ? 0.5 : 0 }}
                        style={{
                          boxShadow: `0 0 25px ${badge.shadowColor}`,
                        }}
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${badge.color} text-white flex items-center justify-center relative z-10`}
                      >
                        <BadgeIcon className="w-7 h-7 drop-shadow-[0_2px_8px_rgba(255,255,255,0.45)]" />
                      </motion.div>
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 flex items-center justify-center relative z-10 border border-slate-200/30">
                        <Lock className="w-6 h-6 stroke-[1.8]" />
                      </div>
                    )}
                  </div>

                  {/* Text Details */}
                  <div className="space-y-1 relative z-10">
                    <span className={`text-base font-extrabold tracking-tight block ${badge.unlocked ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                      {badge.title}
                    </span>
                    <span className={`text-[10px] font-mono uppercase tracking-wider block font-bold ${badge.unlocked ? badge.textGlow : 'text-slate-400 dark:text-slate-550'}`}>
                      {badge.description}
                    </span>
                  </div>

                  {/* Indicator Pill */}
                  <div className="relative z-10 w-full pt-1.5">
                    {badge.unlocked ? (
                      <span className="inline-block w-full text-[9px] font-extrabold uppercase tracking-wider bg-indigo-50/60 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 py-1 rounded-lg border border-indigo-100/10">
                        🏆 Active Badge
                      </span>
                    ) : (
                      <span className="inline-block w-full text-[9px] font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-500 py-1 rounded-lg border border-slate-200/10 dark:border-slate-800/20">
                        🔒 Locked
                      </span>
                    )}
                  </div>
                </motion.div>

                {/* Highly Refined CSS Group-Hover Tooltip */}
                <div className="absolute z-50 bottom-[108%] left-1/2 transform -translate-x-1/2 w-56 p-3.5 bg-white dark:bg-slate-950 text-slate-800 dark:text-white text-xs rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl scale-95 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-250 ease-out origin-bottom transition-all">
                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/11 pb-1.5 font-bold">
                       <span className="font-extrabold font-mono text-[10px] text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{badge.title} Award</span>
                       <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${badge.unlocked ? 'bg-emerald-50 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                        {badge.unlocked ? 'Earned' : 'Locked'}
                       </span>
                    </div>
                    <div className="space-y-1">
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-medium font-mono uppercase tracking-wider">To unlock:</span>
                      <p className="font-sans font-bold text-slate-800 dark:text-slate-200 leading-snug">{badge.requirement}</p>
                    </div>
                    {badge.unlocked && (
                      <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold pt-1 italic font-sans border-t border-slate-100 dark:border-white/10">
                        ✓ {badge.unlockedText}
                      </div>
                    )}
                  </div>
                  {/* Diamond Tooltip Arrow */}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 w-2.5 h-2.5 bg-white dark:bg-slate-950 border-r border-b border-slate-200 dark:border-slate-800 rotate-45" />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

    </div>
  );
}
