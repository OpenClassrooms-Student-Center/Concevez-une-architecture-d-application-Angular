import { Component, computed, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task } from '../task';

@Component({
  selector: 'app-add-form',
  templateUrl: './add-form.html',
  imports: [
    FormsModule
  ],
  styleUrls: ['./add-form.scss']
})
export class AddForm {

  taskAdded = output<Omit<Task, 'id'>>();
  closeForm = output<void>();

  newTaskTitle = signal('');
  newTaskDescription = signal('');
  newTaskPriority = signal<'low' | 'medium' | 'high'>('medium');
  newTaskDueDate = signal('');
  canAddTask = computed(() => this.newTaskTitle().trim().length > 0);

  addTask() {
    if (!this.canAddTask()) return;
    const task: Omit<Task, 'id'> = {
      title: this.newTaskTitle(),
      description: this.newTaskDescription(),
      priority: this.newTaskPriority(),
      completed: false,
      dueDate: this.newTaskDueDate() ? new Date(this.newTaskDueDate()) : null
    };
    this.taskAdded.emit(task);
  }

  cancelAdd() {
    this.closeForm.emit();
  }
}
