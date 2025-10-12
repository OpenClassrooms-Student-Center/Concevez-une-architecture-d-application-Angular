import { Component, signal } from '@angular/core';
import { TaskListContainer } from './task-list/task-list-container.component';

@Component({
  selector: 'app-root',
  imports: [TaskListContainer],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('task-list-everything-bagel');
}
