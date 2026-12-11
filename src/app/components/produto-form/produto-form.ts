import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProdutoService } from '../../services/product.services';
import { ProductInput } from '../../models/produto';

@Component({
  selector: 'app-produto-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './produto-form.html',
  styleUrl: './produto-form.css'
})
export class ProdutoForm implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ProdutoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required]],
    preco: [null, [Validators.required, Validators.min(0.01)]],
    category: ['', [Validators.required]]
  });

  categorias = ['Remedios', 'Cosmeticos', 'Lanches', 'Vitaminas'];
  produtoId: number | null = null;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.produtoId = Number(idParam);
      this.service.buscarPorId(this.produtoId).subscribe({
        next: (produto) => this.form.patchValue(produto),
        error: () => this.mostrarMensagem('Erro ao carregar medicamento.')
      });
    }
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados: ProductInput = this.form.value;

    if (this.produtoId) {
      this.service.atualizar(this.produtoId, dados).subscribe({
        next: () => {
          this.mostrarMensagem('Medicamento atualizado com sucesso!');
          this.router.navigate(['/produtos']);
        },
        error: () => this.mostrarMensagem('Erro ao atualizar medicamento.')
      });
    } else {
      this.service.criar(dados).subscribe({
        next: () => {
          this.mostrarMensagem('Medicamento cadastrado com sucesso!');
          this.router.navigate(['/produtos']);
        },
        error: () => this.mostrarMensagem('Erro ao cadastrar medicamento.')
      });
    }
  }

  cancelar(): void {
    this.router.navigate(['/produtos']);
  }

  private mostrarMensagem(texto: string): void {
    this.snackBar.open(texto, 'Fechar', { duration: 3000 });
  }
}