/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ViewType } from '../types';
import { CheckCircle, Shield, Zap, Sparkles, MoveRight, ArrowRight, KanbanSquare, CheckSquare, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeViewProps {
  onNavigate: (view: ViewType) => void;
}

export default function HomeView({ onNavigate }: HomeViewProps) {
  const features = [
    {
      icon: <CheckSquare className="w-5.5 h-5.5 text-indigo-600" />,
      title: "Real-time Task Tracking",
      description: "Organize, prioritize, and monitor all your assignments seamlessly with real-time status updates."
    },
    {
      icon: <Zap className="w-5.5 h-5.5 text-amber-500" />,
      title: "Priority Categorization",
      description: "Classify your duties with Low, Medium, and High hierarchy badges so you never miss an urgent deadline."
    },
    {
      icon: <Shield className="w-5.5 h-5.5 text-emerald-500" />,
      title: "Secure Account Validation",
      description: "Built-in account registration ensures and retains your private task tracking securely."
    },
    {
      icon: <Sparkles className="w-5.5 h-5.5 text-indigo-500" />,
      title: "Visual Productivity Meter",
      description: "Watch your stats progress instantly dynamically calculating complete metrics live upon task checkoffs."
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-transparent flex flex-col justify-between">
      
      {/* Premium Ambient Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full filter blur-[100px] animate-float-1 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-14%] w-[60%] h-[50%] bg-purple-200/30 rounded-full filter blur-[120px] animate-float-2 pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[35%] h-[35%] bg-blue-100/40 rounded-full filter blur-[80px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 w-full z-10">
        <div className="flex flex-col items-center text-center">
          
          {/* Animated Hero text */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-6 max-w-3xl"
          >
            <h1 className="text-4.5xl sm:text-5.5xl lg:text-6.5xl font-sans font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
              Organize your goals with{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
                frictionless clarity.
              </span>
            </h1>
            
            {/* Highly Polished Premium Motivational Typography Block */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6 }}
              className="space-y-4 max-w-2xl mx-auto py-4"
            >
              <p className="text-slate-800 dark:text-slate-200 text-lg sm:text-xl font-extrabold tracking-tight">
                Stop missing your goals.
              </p>
              
              <p className="text-xl sm:text-2.5xl font-black tracking-tight text-slate-900 dark:text-white leading-snug">
                Build <span className="bg-gradient-to-r from-indigo-600 to-indigo-505 dark:from-indigo-400 dark:to-indigo-300 bg-clip-text text-transparent font-black drop-shadow-[0_0_12px_rgba(99,102,241,0.2)]">habits</span>. Track <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent font-black drop-shadow-[0_0_12px_rgba(16,185,129,0.2)]">progress</span>. Stay <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent font-black drop-shadow-[0_0_12px_rgba(245,158,11,0.2)]">consistent</span>.
              </p>
              
              <p className="text-indigo-600/90 dark:text-indigo-400/90 text-xs sm:text-sm font-bold uppercase tracking-widest font-mono">
                Your personal productivity system.
              </p>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.45 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <button 
                onClick={() => onNavigate('signup')} 
                className="group w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold text-sm uppercase tracking-wider px-9 py-4.5 rounded-2xl transition-all duration-200 active:scale-[0.97] shadow-xl shadow-indigo-500/25 dark:shadow-indigo-900/30 hover:shadow-indigo-500/35 hover:-translate-y-0.5 cursor-pointer relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <span>Get Started Free</span>
                  <MoveRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="absolute inset-0 w-1/2 h-full bg-white/10 skew-x-[-20deg] -translate-x-full group-hover:translate-x-[250%] transition-transform duration-1000 ease-out" />
              </button>
              
              <button 
                onClick={() => onNavigate('login')} 
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/80 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200 font-extrabold text-sm uppercase tracking-wider px-9 py-4.5 border border-slate-200/60 dark:border-slate-850 shadow-3xs hover:shadow-2xs rounded-2xl transition-all duration-150 active:scale-[0.97] hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Access Dashboard</span>
                <ArrowRight className="w-4.5 h-4.5 text-slate-400 dark:text-slate-500" />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Productivity Benefits / Features Grid */}
      <div className="relative bg-white/60 border-y border-indigo-100/10 py-20 w-full z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-3xl font-sans font-extrabold text-slate-900 tracking-tight leading-none">
              A meticulously designed workspace module
            </h2>
            <p className="text-slate-500 text-sm font-medium">
              Formulated to maximize productivity, focus your thoughts, and highlight critical achievements.
            </p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, idx) => (
              <motion.div 
                key={idx}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/50 shadow-3xs hover:shadow-xs transition-all duration-200"
              >
                <div className="p-3 bg-indigo-50/70 w-fit rounded-xl border border-indigo-100/30 mb-5 shadow-2xs text-indigo-600">
                  {feature.icon}
                </div>
                <h3 className="font-sans font-bold text-slate-900 text-base mb-2 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed font-normal">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>

        </div>
      </div>

      {/* Footer Design */}
      <footer className="relative bg-slate-900 text-slate-400 text-xs py-8 w-full border-t border-slate-800 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-indigo-500 rounded-sm"></div>
            <span className="font-sans font-extrabold text-white text-sm tracking-tight text-slate-200">TaskFlow Platform</span>
            <span className="ml-2 text-slate-500 font-mono font-bold uppercase tracking-wider text-[10px]">Ver 2026.06</span>
          </div>
          <p className="text-[#94a3b8] font-mono text-center sm:text-right">
            © 2026 TaskFlow. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
