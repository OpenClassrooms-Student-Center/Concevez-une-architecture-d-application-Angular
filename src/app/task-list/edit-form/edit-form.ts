import { Component, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-form',
  template: `
		<div class="edit-form">
			<input [(ngModel)]="editTitle" class="edit-input">
			<textarea [(ngModel)]="editDescription" class="edit-textarea"></textarea>
			<select [(ngModel)]="editPriority" class="edit-select">
				<option value="low">Basse</option>
				<option value="medium">Moyenne</option>
				<option value="high">Haute</option>
			</select>
			<input type="date" [(ngModel)]="editDueDate" class="edit-input">
			<div class="edit-actions">
				<button (click)="onSaveEdit()">Sauvegarder</button>
				<button (click)="onCancelEdit()">Annuler</button>
			</div>
		</div>
  `,
  imports: [
    FormsModule
  ],
  styles: `
    .edit-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .edit-input, .edit-textarea, .edit-select {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }

    .edit-textarea {
      height: 60px;
      resize: vertical;
    }

    .edit-actions {
      display: flex;
      gap: 10px;
    }
  `
})
export class EditForm {
  editTitle = model('');
  editDescription = model('');
  editPriority = model<'low' | 'medium' | 'high'>('medium');
  editDueDate = model('');

  saveEdit = output<void>();
  cancelEdit = output<void>();

  onSaveEdit() {
    this.saveEdit.emit();
  }

  onCancelEdit() {
    this.cancelEdit.emit();
  }
}
