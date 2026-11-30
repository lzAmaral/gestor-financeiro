import { Component } from '@angular/core';
import { Movimentacoes } from './components/movimentacoes/movimentacoes';

@Component({
  imports: [Movimentacoes],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
