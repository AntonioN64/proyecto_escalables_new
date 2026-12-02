import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { API_URL } from './api';
import { Paginado, Propuesta } from './modelos';

export interface DatosPropuesta {
    termino: string;
    definicion: string;
    dato: string;
    categoria: string;
}

@Injectable({ providedIn: 'root' })
export class PropuestaService {
    private http = inject(HttpClient);
    private url = `${API_URL}/propuestas`;

    crear(datos: DatosPropuesta): Observable<unknown> {
        return this.http.post(this.url, datos);
    }

    mias(): Observable<Propuesta[]> {
        return this.http
            .get<{ propuestas: Propuesta[] }>(`${this.url}/mias`)
            .pipe(map((res) => res.propuestas));
    }

    cancelar(id: string): Observable<unknown> {
        return this.http.delete(`${this.url}/${id}`);
    }

    listar(estado: string, pagina = 1): Observable<{ propuestas: Propuesta[] } & Paginado> {
        const params: Record<string, string | number> = { pagina };
        if (estado) params['estado'] = estado;
        return this.http.get<{ propuestas: Propuesta[] } & Paginado>(this.url, { params });
    }

    revisar(id: string, estado: 'aprobada' | 'rechazada', comentarioAdmin: string): Observable<unknown> {
        return this.http.patch(`${this.url}/${id}`, { estado, comentarioAdmin });
    }

    eliminar(id: string): Observable<unknown> {
        return this.http.delete(`${API_URL}/admin/propuestas/${id}`);
    }
}
