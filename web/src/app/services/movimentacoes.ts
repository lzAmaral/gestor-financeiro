import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Movimentacao {
  _id?: string;
  descricao: string;
  valor: number;
  tipo: 'entrada' | 'saida';
  categoria: string;
  data: string;
}

@Injectable({
  providedIn: 'root'
})
export class MovimentacoesService {
  private http = inject(HttpClient);
  private base = 'http://localhost:3000/movimentacoes';

  listar(): Observable<Movimentacao[]> {
    return this.http.get<Movimentacao[]>(this.base);
  }
  criar(movimentacao: Movimentacao): Observable<Movimentacao> {
    return this.http.post<Movimentacao>(this.base, movimentacao);
  }
  atualizar(id: string, movimentacao: Movimentacao): Observable<Movimentacao> {
    return this.http.put<Movimentacao>(`${this.base}/${id}`, movimentacao);
  }
  excluir(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
