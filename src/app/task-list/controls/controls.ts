import { Component, model } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-controls',
  template: `
		<div class="controls">
			<button (click)="toggleAddForm()" class="add-btn">
				{{ showAddForm() ? 'Annuler' : 'Nouvelle tâche' }}
			</button>

			<input
					[(ngModel)]="searchTerm"
					placeholder="Rechercher..."
					class="search-input">

			<select [(ngModel)]="filterType" class="filter-select">
				<option value="all">Toutes</option>
				<option value="active">Actives</option>
				<option value="completed">Terminées</option>
			</select>

			<select [(ngModel)]="sortBy" class="sort-select">
				<option value="title">Titre</option>
				<option value="priority">Priorité</option>
				<option value="dueDate">Échéance</option>
			</select>
		</div>
  `,
  imports: [
    ReactiveFormsModule,
    FormsModule
  ],
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 20px;
      align-items: center;
    }

    .add-btn {
      background: #007bff;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
    }

    .search-input, .filter-select, .sort-select {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
  `
})
export class Controls {
  searchTerm = model.required<string>();
  filterType = model.required<'all' | 'active' | 'completed'>();
  sortBy = model.required<'title' | 'priority' | 'dueDate'>();
  showAddForm = model.required<boolean>();

  toggleAddForm() {
    this.showAddForm.update(show => !show);
  }
}
