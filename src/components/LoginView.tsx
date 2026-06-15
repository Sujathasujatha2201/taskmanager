/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ViewType, User } from '../types';
import { getUsers } from '../utils/storage';
import { Mail, Lock, AlertCircle, Key, ArrowRight, Sparkles, CheckSquare } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
  onNavigate: (view: ViewType) => void;
}

export default function LoginView({ onLoginSuccess, onNavigate }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Validation and process errors
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Form validation
    if (!email.trim()) {
      setValidationError('Please enter your email address.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setValidationError('Standard email format is required (e.g. user@example.com).');
      return;
    }
    if (!password) {
      setValidationError('Please provide your secret security password.');
      return;
    }

    // Locate user in local storage DB
    const users = getUsers();
    const matchedUser = users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );

    if (!matchedUser) {
      setValidationError('Invalid email or password combination. Try using the default demo user details below.');
      return;
    }

    // Authentication Success
    onLoginSuccess(matchedUser);
  };

  // Quick seed / helper to auto-fill demo accounts for easy inspection
  const fillDemoCredentials = () => {
    setEmail('demo@example.com');
    setPassword('password123');
    setValidationError(null);
  };

  return (
    <div className="relative bg-transparent min-h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      
      {/* Background blobs & Glowing particles */}
      <div className="absolute top-[10%] left-[-10%] w-[45%] h-[45%] bg-indigo-200/40 dark:bg-indigo-900/15 rounded-full filter blur-[100px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-[5%] right-[-10%] w-[45%] h-[45%] bg-purple-200/40 dark:bg-purple-900/15 rounded-full filter blur-[100px] pointer-events-none animate-float-2" />
      
      {/* Floating Sparkles in Background */}
      <motion.div 
        animate={{ y: [0, -12, 0], opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[20%] right-[15%] text-indigo-400 dark:text-indigo-300 pointer-events-none hidden sm:block"
      >
        <Sparkles className="w-8 h-8 text-indigo-400" />
      </motion.div>
      <motion.div 
        animate={{ y: [0, 15, 0], opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[20%] left-[15%] text-purple-400 dark:text-purple-300 pointer-events-none hidden sm:block"
      >
        <Sparkles className="w-6 h-6 text-purple-400" />
      </motion.div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Brand identity */}
        <div className="flex justify-center mb-6">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white rounded-xl shadow-lg neon-glow-indigo">
              <CheckSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="font-sans font-extrabold text-xl tracking-tight text-slate-800 dark:text-white">
              Task<span className="text-indigo-600 dark:text-indigo-400 drop-shadow-[0_0_10px_rgba(99,102,241,0.4)]">Flow</span>
            </span>
          </motion.div>
        </div>

        <motion.h2 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center text-3xl font-sans font-extrabold text-slate-900 dark:text-white tracking-tight leading-none"
        >
          Welcome back to <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent glow-text">TaskFlow</span>
        </motion.h2>
        
        <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
          Or{' '}
          <button
            onClick={() => onNavigate('signup')}
            className="font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors focus:underline cursor-pointer"
          >
            create a new account for free
          </button>
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        whileHover={{ boxShadow: "0 0 45px rgba(99, 102, 241, 0.25)" }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="mt-8 relative z-10 sm:mx-auto sm:w-full sm:max-w-md transition-shadow duration-505"
      >
        <div className="glass-card py-8 px-6 sm:px-10 border border-white/60 dark:border-slate-850/60 shadow-2xl rounded-3xl relative overflow-hidden">
          {/* Top subtle decorative neon band representing light reflection */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_1px_15px_rgba(99,102,241,0.5)]" />
          
          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            
            {/* Error banner block */}
            {validationError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 p-4 flex gap-3 text-rose-800 dark:text-rose-300 text-xs font-semibold leading-relaxed"
              >
                <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 animate-bounce" />
                <div className="flex-1">{validationError}</div>
              </motion.div>
            )}

            {/* Email input field */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Email Address
              </label>
              <div className="relative rounded-md shadow-3xs glow-input-active group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="block w-full pl-10 pr-4 py-3 bg-white/70 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            {/* Password input field */}
            <div className="space-y-2">
              <label htmlFor="password" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Password
              </label>
              <div className="relative rounded-md shadow-3xs glow-input-active group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-4 py-3 bg-white/70 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            {/* Primary sign-in submit button */}
            <div>
              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                type="submit"
                className="w-full flex justify-center py-3.5 px-4 rounded-2xl shadow-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] glow-btn-primary transition-all duration-250 cursor-pointer"
              >
                Sign In to Workspace
              </motion.button>
            </div>
          </form>

          {/* Quick Demo Pre-population section */}
          <div className="mt-8 pt-6 border-t border-indigo-100/30 dark:border-slate-800/60 flex flex-col items-center select-none">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold tracking-wider font-mono mb-3">Quick Demo Access</span>
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 0 15px rgba(99, 102, 241, 0.25)" }}
              whileTap={{ scale: 0.97 }}
              onClick={fillDemoCredentials}
              className="group flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-all duration-200 px-4 py-3 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/30 cursor-pointer"
              type="button"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Fill Sarah Jenkins Demo Details</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
            </motion.button>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 italic mt-2.5 text-center max-w-[280px]">
              Fills email: <strong className="font-mono text-indigo-500 dark:text-indigo-450">demo@example.com</strong> password: <strong className="font-mono text-indigo-500 dark:text-indigo-450">password123</strong>
            </span>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
