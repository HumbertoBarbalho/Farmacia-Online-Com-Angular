export interface Produto{
    id: number;
    name: string;
    description: string;
    preco: number;
    category: string;

}

export type ProductInput = Omit<Produto, 'id'>;

export interface ProductQuery {
    search?: string;
    category?: string;
    page: number;
    size: number;
    sort?: keyof Produto;
    order?: 'asc' | 'desc';
}

export interface Page<T> {
    itens: T[];
    total: number;
}