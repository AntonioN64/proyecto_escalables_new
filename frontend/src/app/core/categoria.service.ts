import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { API_URL } from './api';
import { Categoria } from './modelos';

export interface DatosCategoria {
    clave: string;
    nombre: string;
    descripcion: string;
    activa: boolean;
}

@Injectable({ providedIn: 'root' })
export class CategoriaService {
    private http = inject(HttpClient);
    private url = `${API_URL}/categorias`;

    listar(soloActivas = false): Observable<Categoria[]> {
        const params: Record<string, string> = soloActivas ? { activas: 'true' } : {};
        return this.http
            .get<{ categorias: Categoria[] }>(this.url, { params })
            .pipe(map((res) => res.categorias));
    }

    crear(datos: DatosCategoria): Observable<unknown> {
        return this.http.post(this.url, datos);
    }

    actualizar(id: string, datos: DatosCategoria): Observable<unknown> {
        return this.http.put(`${this.url}/${id}`, datos);
    }

    eliminar(id: string): Observable<unknown> {
        return this.http.delete(`${this.url}/${id}`);
    }
}
