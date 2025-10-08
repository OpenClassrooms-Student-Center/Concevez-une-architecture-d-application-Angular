// task.interface.ts
export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: Date | null;
}

// task.facade.ts
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TaskFacade {
  private _tasks = signal<Task[]>([
    {
      id: '1',
      title: 'Finaliser le rapport Q4',
      description: 'Compléter l\'analyse des performances et préparer la présentation',
      completed: false,
      priority: 'high',
      dueDate: new Date('2025-01-15')
    },
    {
      id: '2',
      title: 'Révision du code Angular',
      description: 'Examiner les nouvelles fonctionnalités signals dans la branche feature/signals',
      completed: true,
      priority: 'medium',
      dueDate: new Date('2025-01-10')
    },
    {
      id: '3',
      title: 'Planifier les vacances d\'été',
      description: 'Rechercher des destinations et réserver les vols',
      completed: false,
      priority: 'low',
      dueDate: new Date('2025-03-01')
    }
  ]);

  tasks = this._tasks.asReadonly();

  addTask(task: Omit<Task, 'id'>): void {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID()
    };
    this._tasks.update(tasks => [...tasks, newTask]);
  }

  toggleTask(id: string): void {
    this._tasks.update(tasks =>
      tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  deleteTask(id: string): void {
    this._tasks.update(tasks => tasks.filter(task => task.id !== id));
  }

  updateTask(id: string, updates: Partial<Task>): void {
    this._tasks.update(tasks =>
      tasks.map(task =>
        task.id === id ? { ...task, ...updates } : task
      )
    );
  }
}
