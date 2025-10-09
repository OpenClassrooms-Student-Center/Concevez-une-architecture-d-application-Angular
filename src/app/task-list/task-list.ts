import { Component, input, output, signal } from '@angular/core';
import { EditForm } from './edit-form/edit-form';
import { TaskCardContents } from './task-card-contents/task-card-contents';
import { Task } from './task';

@Component({
  selector: 'app-task-list',
  template: `
		<div class="task-list">
			@if (tasks().length === 0) {
				<div class="empty-state">
					<p>Aucune tâche trouvée</p>
				</div>
			} @else {
				@for (task of tasks(); track task.id) {
					<div class="task-card" [class.completed]="task.completed">
						@if (editingTaskId() === task.id) {
							<app-edit-form [(editTitle)]="editTitle"
														 [(editDescription)]="editDescription"
														 [(editPriority)]="editPriority"
														 [(editDueDate)]="editDueDate"
														 (saveEdit)="onSaveEdit(task)"
														 (cancelEdit)="cancelEdit()"
							/>
						} @else {
							<app-task-card-contents [task]="task"
																			(toggleTask)="onToggleTask(task.id)"
																			(deleteTask)="onDeleteTask(task.id)"
																			(duplicateTask)="onDuplicateTask(task)"
																			(startEdit)="startEdit(task)"/>
						}
					</div>
				}
			}
		</div>
  `,
  imports: [
    EditForm,
    TaskCardContents
  ],
  styles: `
    .task-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .task-card {
      border: 1px solid #ddd;
      padding: 15px;
      border-radius: 8px;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .task-card.completed {
      opacity: 0.7;
      background: #f8f9fa;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: #666;
    }
  `
})
export class TaskList {
  tasks = input<Task[]>([]);
  updateTask = output<Task>();
  toggleTask = output<string>();
  deleteTask = output<string>();
  duplicateTask = output<Omit<Task, 'id'>>();

  editingTaskId = signal<string | null>(null);

  editTitle = signal('');
  editDescription = signal('');
  editPriority = signal<'low' | 'medium' | 'high'>('medium');
  editDueDate = signal('');

  startEdit(task: Task): void {
    this.editingTaskId.set(task.id);
    this.editTitle.set(task.title);
    this.editDescription.set(task.description);
    this.editPriority.set(task.priority);
    this.editDueDate.set(task.dueDate ? this.formatDateForInput(task.dueDate) : '');
  }

  onSaveEdit(task: Task): void {
    const dueDate = this.editDueDate() ? new Date(this.editDueDate()) : null;

    this.updateTask.emit({
      id: task.id,
      title: this.editTitle(),
      description: this.editDescription(),
      priority: this.editPriority(),
      dueDate,
      completed: task.completed,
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

  onToggleTask(id: string): void {
    this.toggleTask.emit(id);
  }

  onDeleteTask(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      this.deleteTask.emit(id);
    }
  }

  onDuplicateTask(task: Task): void {
    this.duplicateTask.emit({
      title: task.title,
      description: task.description,
      priority: task.priority,
      completed: false,
      dueDate: task.dueDate
    });
  }

  private formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
