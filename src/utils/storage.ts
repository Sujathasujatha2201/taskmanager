/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, User } from '../types';

const USERS_KEY = 'task_manager_users';
const TASKS_KEY = 'task_manager_tasks';
const SESSION_KEY = 'task_manager_session';

// Helper to seed initial data if localStorage is empty
export function initializeStorage() {
  const existingUsers = localStorage.getItem(USERS_KEY);
  const existingTasks = localStorage.getItem(TASKS_KEY);

  // Seed default demo user if no users exist
  if (!existingUsers) {
    const demoUser: User = {
      id: 'demo-user-123',
      name: 'Sarah Jenkins',
      email: 'demo@example.com',
      password: 'password123',
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([demoUser]));
    
    // Auto-login to demo user initially to facilitate instant dashboard previewing,
    // but the user can also log out and sign up/sign in normally.
    if (!localStorage.getItem(SESSION_KEY)) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ id: demoUser.id, name: demoUser.name, email: demoUser.email }));
    }
  }

  // Seed default tasks if empty
  if (!existingTasks) {
    const demoTasks: Task[] = [
      {
        id: 'task-1',
        userId: 'demo-user-123',
        title: 'Design Dashboard Wireframes',
        description: 'Create high-fidelity wireframes for the new task management analytics tab and layout options.',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days from now
        priority: 'high',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-2',
        userId: 'demo-user-123',
        title: 'Implement JWT Auth Service Backend',
        description: 'Set up Express middleware with headers parsing and verify token signatures securely.',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
        priority: 'medium',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-3',
        userId: 'demo-user-123',
        title: 'Conduct Design Assets Audit',
        description: 'Establish consistent SVG icons use across app views and remove unused styles.',
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // yesterday
        priority: 'low',
        status: 'completed',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-4',
        userId: 'demo-user-123',
        title: 'Write Internship Project Documentation',
        description: 'Flesh out README.md specifying component architecture, state management and layout principles.',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        priority: 'high',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    ];
    localStorage.setItem(TASKS_KEY, JSON.stringify(demoTasks));
  }
}

// User methods
export function getUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveUser(user: User): boolean {
  const users = getUsers();
  if (users.find(u => u.email.toLowerCase() === user.email.toLowerCase())) {
    return false; // Email already exists
  }
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return true;
}

// Session methods
export function getSession(): User | null {
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

export function setSession(user: User | null) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email }));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

// Task methods
export function getTasks(userId: string): Task[] {
  const data = localStorage.getItem(TASKS_KEY);
  if (!data) return [];
  const allTasks: Task[] = JSON.parse(data);
  return allTasks.filter(task => task.userId === userId);
}

export function saveTask(task: Task) {
  const data = localStorage.getItem(TASKS_KEY);
  const allTasks: Task[] = data ? JSON.parse(data) : [];
  
  const existingIdx = allTasks.findIndex(t => t.id === task.id);
  if (existingIdx > -1) {
    allTasks[existingIdx] = task;
  } else {
    allTasks.push(task);
  }
  localStorage.setItem(TASKS_KEY, JSON.stringify(allTasks));
}

export function deleteTask(taskId: string) {
  const data = localStorage.getItem(TASKS_KEY);
  if (!data) return;
  const allTasks: Task[] = JSON.parse(data);
  const filtered = allTasks.filter(t => t.id !== taskId);
  localStorage.setItem(TASKS_KEY, JSON.stringify(filtered));
}
