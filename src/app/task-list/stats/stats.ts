import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stats',
  template: `
		<div class="stats">
			<span>Total: {{ total() }}</span>
			<span>Actives: {{ completed() }}</span>
			<span>Terminées: {{ active() }}</span>
		</div>
  `,
  styles: `
    .stats {
      display: flex;
      gap: 20px;
      justify-content: center;
      margin-bottom: 20px;
      padding: 10px;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .stats span {
      font-weight: 500;
    }
  `
})
export class Stats {
  total = input<number>();
  completed = input<number>();
  active = input<number>();
}
