import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from './api';
import { Paginado, RespuestaReto, RetoAdmin, RetoArchivo } from './modelos';

@Injectable({ providedIn: 'root' })
export class RetoService {
    private http = inject(HttpClient);
    private url = `${API_URL}/retos`;

    archivo(pagina = 1): Observable<{ retos: RetoArchivo[] } & Paginado> {
        return this.http.get<{ retos: RetoArchivo[] } & Paginado>(`${this.url}/archivo`, {
            params: { pagina, limite: 12 },
        });
    }

    porId(id: string): Observable<RespuestaReto> {
        return this.http.get<RespuestaReto>(`${this.url}/${id}`);
    }

    listar(desde: string, hasta: string): Observable<{ retos: RetoAdmin[] } & Paginado> {
        return this.http.get<{ retos: RetoAdmin[] } & Paginado>(this.url, {
            params: { desde, hasta, limite: 50 },
        });
    }

    crear(fecha: string, palabra: string): Observable<unknown> {
        return this.http.post(this.url, { fecha, palabra });
    }

    actualizar(id: string, datos: { fecha?: string; palabra?: string }): Observable<unknown> {
        return this.http.put(`${this.url}/${id}`, datos);
    }

    eliminar(id: string): Observable<unknown> {
        return this.http.delete(`${this.url}/${id}`);
    }
}
