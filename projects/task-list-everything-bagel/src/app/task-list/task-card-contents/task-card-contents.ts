import { Component, computed, input, output } from '@angular/core';
import { Task } from '../task';

@Component({
  selector: 'app-task-card-contents',
  templateUrl: './task-card-contents.html',
  styleUrls: ['./task-card-contents.scss']
})
export class TaskCardContents {
  task = input.required<Task>();
  priorityLabel = computed(() => this.getPriorityLabel(this.task().priority));
  toggleTask = output<void>();
  startEdit = output<void>();
  duplicateTask = output<void>();
  deleteTask = output<void>();

  onToggleTask() {
    this.toggleTask.emit();
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('fr-FR');
  }

  isOverdue(): boolean {
    const task = this.task();
    if (!task.dueDate || task.completed) {
      return false;
    }
    return task.dueDate < new Date();
  }

  onStartEdit() {
    this.startEdit.emit();
  }

  onDuplicateTask() {
    this.duplicateTask.emit();
  }

  onDeleteTask() {
    this.deleteTask.emit();
  }

  private getPriorityLabel(priority: 'low' | 'medium' | 'high'): string {
    const labels = { low: 'Basse', medium: 'Moyenne', high: 'Haute' };
    return labels[priority];
  }
}
