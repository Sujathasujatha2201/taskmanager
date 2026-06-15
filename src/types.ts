/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
  category?: string;
  duration?: number; // estimated duration in minutes
  startTime?: string; // 24h format e.g. "09:30"
}

export type ViewType = 'home' | 'login' | 'signup' | 'dashboard' | 'add-task' | 'edit-task' | 'profile' | 'planner';
