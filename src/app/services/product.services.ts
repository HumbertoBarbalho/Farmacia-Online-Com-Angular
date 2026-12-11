import { Injectable, inject } from "@angular/core";
import { Observable, map} from "rxjs";
import { HttpClient, HttpParams } from "@angular/common/http";
import {Produto, ProductInput, ProductQuery, Page } from '../models/produto';

@Injectable ({ providedIn: 'root'})
export class ProdutoService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/produtos';

  listar(query: ProductQuery): Observable<Page<Produto>> {
    let params = new HttpParams()
      .set('_page', query.page + 1) // MatPaginator começa em 0, json-server em 1
      .set('_limit', query.size);

    if (query.search) params = params.set('q', query.search);
    if (query.category) params = params.set('category', query.category);
    if (query.sort) {
      params = params.set('_sort', query.sort).set('_order', query.order ?? 'asc');
    }

    return this.http
      .get<Produto[]>(this.apiUrl, { params, observe: 'response' })
      .pipe(
        map(res => ({
          itens: res.body ?? [],
          total: Number(res.headers.get('X-Total-Count') ?? 0),
        }))
      );
  }

  buscarPorId(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.apiUrl}/${id}`);
  }

  criar(produto: ProductInput): Observable<Produto> {
    return this.http.post<Produto>(this.apiUrl, produto);
  }

  atualizar(id: number, produto: ProductInput): Observable<Produto> {
    return this.http.put<Produto>(`${this.apiUrl}/${id}`, produto);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
