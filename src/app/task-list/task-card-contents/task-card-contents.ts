import { Component, input, output } from '@angular/core';
import { Task } from '../task';

@Component({
  selector: 'app-task-card-contents',
  templateUrl: './task-card-contents.html',
  styleUrls: ['./task-card-contents.scss']
})
export class TaskCardContents {
  task = input.required<Task>();
  toggleTask = output<string>();
  startEdit = output<Task>();
  duplicateTask = output<Task>();
  deleteTask = output<string>();

  onToggleTask(id: string) {
    this.toggleTask.emit(id);
  }

  getPriorityLabel(priority: 'low' | 'medium' | 'high'): string {
    const labels = { low: 'Basse', medium: 'Moyenne', high: 'Haute' };
    return labels[priority];
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('fr-FR');
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.completed) return false;
    return task.dueDate < new Date();
  }

  onStartEdit(task: Task) {
    this.startEdit.emit(task);
  }

  onDuplicateTask(task: Task) {
    this.duplicateTask.emit(task);
  }

  onDeleteTask(id: string) {
    this.deleteTask.emit(id);
  }
}
