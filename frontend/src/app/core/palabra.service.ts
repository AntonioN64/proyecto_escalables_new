import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from './api';
import { Paginado, Palabra } from './modelos';

export interface DatosPalabra {
    termino: string;
    definicion: string;
    dato: string;
    categoria: string;
    activa: boolean;
}

@Injectable({ providedIn: 'root' })
export class PalabraService {
    private http = inject(HttpClient);
    private url = `${API_URL}/palabras`;

    listar(filtros: { q?: string; categoria?: string; pagina?: number; limite?: number }): Observable<
        { palabras: Palabra[] } & Paginado
    > {
        const params: Record<string, string | number> = {};
        if (filtros.q) params['q'] = filtros.q;
        if (filtros.categoria) params['categoria'] = filtros.categoria;
        if (filtros.pagina) params['pagina'] = filtros.pagina;
        if (filtros.limite) params['limite'] = filtros.limite;
        return this.http.get<{ palabras: Palabra[] } & Paginado>(this.url, { params });
    }

    crear(datos: DatosPalabra): Observable<unknown> {
        return this.http.post(this.url, datos);
    }

    actualizar(id: string, datos: DatosPalabra): Observable<unknown> {
        return this.http.put(`${this.url}/${id}`, datos);
    }

    eliminar(id: string): Observable<unknown> {
        return this.http.delete(`${this.url}/${id}`);
    }
}
