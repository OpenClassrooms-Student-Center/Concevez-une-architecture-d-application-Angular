import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskFacade } from './task.facade';
import { Task } from './task';
import { Stats } from './stats/stats';
import { AddForm } from './add-form/add-form';
import { Controls } from './controls/controls';
import { TaskList } from './task-list';

@Component({
  selector: 'app-task-list-container',
  standalone: true,
  imports: [FormsModule, Stats, AddForm, Controls, TaskList],
  templateUrl: './task-list-container.component.html',
  styleUrl: './task-list-container.component.scss',
})
export class TaskListContainer {
  private taskFacade = inject(TaskFacade);

  showAddForm = signal(false);
  searchTerm = signal('');
  filterType = signal<'all' | 'active' | 'completed'>('all');
  sortBy = signal<'title' | 'priority' | 'dueDate'>('title');

  allTasks = this.taskFacade.tasks;

  activeTasks = computed(() =>
    this.allTasks().filter(task => !task.completed)
  );

  completedTasks = computed(() =>
    this.allTasks().filter(task => task.completed)
  );

  filteredTasks = computed(() => {
    let tasks = this.allTasks();

    if (this.filterType() === 'active') {
      tasks = tasks.filter(task => !task.completed);
    } else if (this.filterType() === 'completed') {
      tasks = tasks.filter(task => task.completed);
    }

    const search = this.searchTerm().toLowerCase();
    if (search) {
      tasks = tasks.filter(task =>
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)
      );
    }

    const sortBy = this.sortBy();
    tasks.sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.getTime() - b.dueDate.getTime();
      }
      return 0;
    });

    return tasks;
  });

  addTask(task: Omit<Task, 'id'>): void {
    this.taskFacade.addTask(task);
    this.showAddForm.set(false);
  }

  cancelAdd(): void {
    this.showAddForm.set(false);
  }

  toggleTask(id: string) {
    this.taskFacade.toggleTask(id);
  }

  deleteTask(id: string) {
    this.taskFacade.deleteTask(id);
  }

  duplicateTask(task: Omit<Task, 'id'>) {
    this.taskFacade.addTask({
      title: `${task.title} (copie)`,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      completed: false
    });
  }

  updateTask(task: Task) {
    this.taskFacade.updateTask(task.id, {
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      completed: task.completed
    });
  }
}
