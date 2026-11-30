import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Movimentacao, MovimentacoesService } from '../../services/movimentacoes';

const CATEGORIAS = [
  { nome: 'Salário',     cor: '#16a34a' },
  { nome: 'Alimentação', cor: '#ea580c' },
  { nome: 'Moradia',     cor: '#2563eb' },
  { nome: 'Transporte',  cor: '#9333ea' },
  { nome: 'Lazer',       cor: '#db2777' },
  { nome: 'Saúde',       cor: '#0891b2' },
  { nome: 'Educação',    cor: '#ca8a04' },
  { nome: 'Outros',      cor: '#64748b' },
];

@Component({
  imports: [FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  selector: 'app-movimentacoes',
  styleUrl: './movimentacoes.css',
  templateUrl: './movimentacoes.html',
})
export class Movimentacoes {
  private service = inject(MovimentacoesService);
  categorias = CATEGORIAS;

  movimentacoes = signal<Movimentacao[]>([]);
  filtroCategoria = signal('');
  carregando = signal(false);
  erro = signal('');

  // bindings do form
  form: Movimentacao = this.formVazio();
  editandoId: string | null = null;

  listaFiltrada = computed(() => {
    const filtro = this.filtroCategoria();
    return filtro
      ? this.movimentacoes().filter(m => m.categoria === filtro)
      : this.movimentacoes();
  });

  totalEntradas = computed(() => this.somar('entrada'));
  totalSaidas = computed(() => this.somar('saida'));
  saldo = computed(() => this.totalEntradas() - this.totalSaidas());

  // grafico de pizza
  despesasPorCategoria = computed(() => {
    const total = this.totalSaidas();
    return CATEGORIAS
      .map(c => {
        const valor = this.movimentacoes()
          .filter(m => m.tipo === 'saida' && m.categoria === c.nome)
          .reduce((soma, m) => soma + m.valor, 0);
        return { ...c, valor, percentual: total ? (valor / total) * 100 : 0 };
      })
      .filter(c => c.valor > 0);
  });

  fundoPizza = computed(() => {
    let inicio = 0;
    const fatias = this.despesasPorCategoria().map(c => {
      const fim = inicio + c.percentual;
      const fatia = `${c.cor} ${inicio}% ${fim}%`;
      inicio = fim;
      return fatia;
    });
    return `conic-gradient(${fatias.join(', ')})`;
  });

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.service.listar().subscribe({
      next: lista => {
        this.movimentacoes.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar as movimentações');
        this.carregando.set(false);
      },
    });
  }

  salvar() {
    this.erro.set('');
    const requisicao = this.editandoId
      ? this.service.atualizar(this.editandoId, this.form)
      : this.service.criar(this.form);

    requisicao.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: e => this.erro.set(e.error?.error ?? 'Erro ao salvar'),
    });
  }

  editar(m: Movimentacao) {
    this.editandoId = m._id!;
    this.form = { ...m, data: m.data.substring(0, 10) };
  }

  cancelarEdicao() {
    this.editandoId = null;
    this.form = this.formVazio();
  }

  excluir(m: Movimentacao) {
    if (!confirm(`Excluir "${m.descricao}"?`)) return;
    this.service.excluir(m._id!).subscribe(() => this.carregar());
  }

  corDaCategoria(nome: string) {
    return CATEGORIAS.find(c => c.nome === nome)?.cor ?? '#64748b';
  }

  private somar(tipo: 'entrada' | 'saida') {
    return this.movimentacoes()
      .filter(m => m.tipo === tipo)
      .reduce((soma, m) => soma + m.valor, 0);
  }

  private formVazio(): Movimentacao {
    const hoje = new Date().toISOString().substring(0, 10);
    return { descricao: '', valor: 0, tipo: 'saida', categoria: 'Alimentação', data: hoje };
  }
}
