import {Component} from '@angular/core';
import {GameBoardComponent} from './game-board/game-board.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GameBoardComponent],
  template: `
    <game-board></game-board>`,
  styles: []
})
export class AppComponent {
}
