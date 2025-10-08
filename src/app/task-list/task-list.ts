import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskFacade } from './task.facade';
import { Task } from './task';
import { Stats } from './stats/stats';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [FormsModule, Stats],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  private taskFacade = inject(TaskFacade);

  showAddForm = signal(false);
  searchTerm = signal('');
  filterType = signal<'all' | 'active' | 'completed'>('all');
  sortBy = signal<'title' | 'priority' | 'dueDate'>('title');
  editingTaskId = signal<string | null>(null);

  newTaskTitle = signal('');
  newTaskDescription = signal('');
  newTaskPriority = signal<'low' | 'medium' | 'high'>('medium');
  newTaskDueDate = signal('');

  editTitle = signal('');
  editDescription = signal('');
  editPriority = signal<'low' | 'medium' | 'high'>('medium');
  editDueDate = signal('');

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

  canAddTask = computed(() => this.newTaskTitle().trim().length > 0);

  toggleAddForm(): void {
    this.showAddForm.update(show => !show);
    if (!this.showAddForm()) {
      this.resetNewTaskForm();
    }
  }

  addTask(): void {
    if (!this.canAddTask()) return;

    const dueDate = this.newTaskDueDate() ? new Date(this.newTaskDueDate()) : null;

    this.taskFacade.addTask({
      title: this.newTaskTitle(),
      description: this.newTaskDescription(),
      priority: this.newTaskPriority(),
      completed: false,
      dueDate
    });

    this.resetNewTaskForm();
    this.showAddForm.set(false);
  }

  cancelAdd(): void {
    this.resetNewTaskForm();
    this.showAddForm.set(false);
  }

  private resetNewTaskForm(): void {
    this.newTaskTitle.set('');
    this.newTaskDescription.set('');
    this.newTaskPriority.set('medium');
    this.newTaskDueDate.set('');
  }

  toggleTask(id: string): void {
    this.taskFacade.toggleTask(id);
  }

  deleteTask(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      this.taskFacade.deleteTask(id);
    }
  }

  duplicateTask(task: Task): void {
    this.taskFacade.addTask({
      title: `${task.title} (copie)`,
      description: task.description,
      priority: task.priority,
      completed: false,
      dueDate: task.dueDate
    });
  }

  startEdit(task: Task): void {
    this.editingTaskId.set(task.id);
    this.editTitle.set(task.title);
    this.editDescription.set(task.description);
    this.editPriority.set(task.priority);
    this.editDueDate.set(task.dueDate ? this.formatDateForInput(task.dueDate) : '');
  }

  saveEdit(task: Task): void {
    const dueDate = this.editDueDate() ? new Date(this.editDueDate()) : null;

    this.taskFacade.updateTask(task.id, {
      title: this.editTitle(),
      description: this.editDescription(),
      priority: this.editPriority(),
      dueDate
    });

    this.cancelEdit();
  }

  cancelEdit(): void {
    this.editingTaskId.set(null);
    this.editTitle.set('');
    this.editDescription.set('');
    this.editPriority.set('medium');
    this.editDueDate.set('');
  }

  getPriorityLabel(priority: 'low' | 'medium' | 'high'): string {
    const labels = { low: 'Basse', medium: 'Moyenne', high: 'Haute' };
    return labels[priority];
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.completed) return false;
    return task.dueDate < new Date();
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('fr-FR');
  }

  private formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
