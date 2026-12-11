import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProdutoService } from '../../services/product.services';
import { Produto, ProductQuery } from '../../models/produto';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-produto-lista',
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    CurrencyPipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
  ],
  templateUrl: './produto-lista.html',
  styleUrl: './produto-lista.css',
})
export class ProdutoLista implements OnInit {
  private service = inject(ProdutoService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  protected colunas = ['name', 'category', 'preco', 'acoes'];
  protected produtos = signal<Produto[]>([]);
  protected total = signal(0);
  protected query: ProductQuery = { page: 0, size: 5 };
  protected busca = new FormControl('', { nonNullable: true });
  protected categoria = new FormControl('', { nonNullable: true });
  protected categorias = ['Remedios', 'Cosmeticos', 'Lanches', 'Vitaminas'];

  constructor() {
    this.busca.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(texto => this.filtrar({ search: texto || undefined }));

    this.categoria.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(cat => this.filtrar({ category: cat || undefined }));
  }

  private filtrar(filtros: Partial<ProductQuery>) {
    this.query = { ...this.query, ...filtros, page: 0 };
    this.carregar();
  }

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.service.listar(this.query).subscribe({
      next: res => {
        this.produtos.set(res.itens);
        this.total.set(res.total);
      },
      error: () => {
        this.snackBar.open('Erro ao carregar medicamentos. Verifique o servidor.', 'Fechar', { duration: 4000 });
      }
    });
  }

  mudarPagina(evento: PageEvent) {
    this.query = { ...this.query, page: evento.pageIndex, size: evento.pageSize };
    this.carregar();
  }

  ordenar(evento: Sort) {
    this.query = {
      ...this.query,
      page: 0,
      sort: evento.direction ? (evento.active as keyof Produto) : undefined,
      order: evento.direction || undefined,
    };
    this.carregar();
  }

  novoProduto() {
    this.router.navigate(['/produtos/novo']);
  }

  editarProduto(id: number) {
    this.router.navigate(['/produtos/editar', id]);
  }

  excluirProduto(produto: Produto) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '350px',
      data: { nome: produto.name }
    });

    dialogRef.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.service.remover(produto.id).subscribe({
          next: () => {
            this.snackBar.open('Medicamento excluído com sucesso!', 'Fechar', { duration: 3000 });
            this.carregar();
          },
          error: () => {
            this.snackBar.open('Erro ao excluir medicamento.', 'Fechar', { duration: 3000 });
          }
        });
      }
    });
  }
}