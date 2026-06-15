/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ViewType, User } from '../types';
import { getUsers, saveUser } from '../utils/storage';
import { User as UserIcon, Mail, Lock, ShieldAlert, AlertCircle, CheckSquare, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface SignupViewProps {
  onSignupSuccess: (user: User) => void;
  onNavigate: (view: ViewType) => void;
}

export default function SignupView({ onSignupSuccess, onNavigate }: SignupViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Form errors
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validation checks
    if (!fullName.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setValidationError('Please enter an email address.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setValidationError('Please provide a valid email format.');
      return;
    }
    if (password.length < 6) {
      setValidationError('Secret password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setValidationError('Passwords do not match. Please verify both inputs.');
      return;
    }

    // Provision new user object
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password: password
    };

    // Commit to Storage Mock database
    const success = saveUser(newUser);
    if (!success) {
      setValidationError('This email address is already registered. Please login instead.');
      return;
    }

    // Auto log-in success
    onSignupSuccess(newUser);
  };

  return (
    <div className="relative bg-transparent min-h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      
      {/* Background blobs */}
      <div className="absolute top-[10%] left-[-10%] w-[45%] h-[45%] bg-indigo-200/40 dark:bg-indigo-900/15 rounded-full filter blur-[100px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-[5%] right-[-10%] w-[45%] h-[45%] bg-purple-200/40 dark:bg-purple-900/15 rounded-full filter blur-[100px] pointer-events-none animate-float-2" />

      {/* Cosmic background particles */}
      <motion.div 
        animate={{ y: [0, 10, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[15%] left-[20%] text-indigo-400 dark:text-indigo-300 pointer-events-none hidden sm:block"
      >
        <Sparkles className="w-6 h-6 text-indigo-300" />
      </motion.div>
      <motion.div 
        animate={{ y: [0, -12, 0], opacity: [0.3, 0.9, 0.3] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[25%] right-[15%] text-purple-400 dark:text-purple-300 pointer-events-none hidden sm:block"
      >
        <Sparkles className="w-8 h-8 text-purple-300 font-black animate-pulse" />
      </motion.div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Brand identity */}
        <div className="flex justify-center mb-6">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white rounded-xl shadow-lg neon-glow-indigo">
              <CheckSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="font-sans font-extrabold text-xl tracking-tight text-slate-800 dark:text-white">
              Task<span className="text-indigo-600 dark:text-indigo-450 drop-shadow-[0_0_10px_rgba(99,102,241,0.4)]">Flow</span>
            </span>
          </motion.div>
        </div>

        <h2 className="text-center text-3xl font-sans font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
          Create password <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent glow-text">credentials</span>
        </h2>
        
        <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
          Already have an active registration?{' '}
          <button
            onClick={() => onNavigate('login')}
            className="font-bold text-indigo-600 dark:text-indigo-450 hover:text-indigo-500 transition-colors focus:underline cursor-pointer"
          >
            Login here instead
          </button>
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        whileHover={{ boxShadow: "0 0 45px rgba(99, 102, 241, 0.25)" }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="mt-8 relative z-10 sm:mx-auto sm:w-full sm:max-w-md transition-shadow duration-500"
      >
        <div className="glass-card py-8 px-6 sm:px-10 border border-white/60 dark:border-slate-850/60 shadow-2xl rounded-3xl relative overflow-hidden">
          {/* Top aesthetic cosmic neon border reflection */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_1px_15px_rgba(99,102,241,0.5)]" />
          
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            
            {/* Error notifications */}
            {validationError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-905/30 p-4 flex gap-3 text-rose-800 dark:text-rose-300 text-xs font-semibold leading-relaxed"
              >
                <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 animate-bounce" />
                <div className="flex-1">{validationError}</div>
              </motion.div>
            )}

            {/* Display Name Input */}
            <div className="space-y-1.5">
              <label htmlFor="name" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Full Name
              </label>
              <div className="relative rounded-md shadow-3xs glow-input-active group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sarah Jenkins"
                  className="block w-full pl-10 pr-4 py-3 bg-white/70 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            {/* Email Address Input */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Email Address
              </label>
              <div className="relative rounded-md shadow-3xs glow-input-active group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah@example.com"
                  className="block w-full pl-10 pr-4 py-3 bg-white/70 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            {/* Password input */}
            <div className="space-y-1.5">
              <label htmlFor="pass" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Password
              </label>
              <div className="relative rounded-md shadow-3xs glow-input-active group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="block w-full pl-10 pr-4 py-3 bg-white/70 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            {/* Confirm password input */}
            <div className="space-y-1.5">
              <label htmlFor="confirm" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Confirm Password
              </label>
              <div className="relative rounded-md shadow-3xs glow-input-active group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <input
                  id="confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat secret password"
                  className="block w-full pl-10 pr-4 py-3 bg-white/70 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all duration-300"
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              className="mt-2 w-full flex justify-center py-3.5 px-4 rounded-2xl shadow-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] glow-btn-primary transition-all duration-250 cursor-pointer"
            >
              Configure Account
            </motion.button>
          </form>

        </div>
      </motion.div>
    </div>
  );
}
