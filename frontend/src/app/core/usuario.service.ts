import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from './api';
import { Estadisticas, Paginado, Usuario } from './modelos';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
    private http = inject(HttpClient);
    private url = `${API_URL}/usuarios`;

    estadisticas(): Observable<Estadisticas> {
        return this.http.get<Estadisticas>(`${this.url}/estadisticas`);
    }

    actualizarCuenta(datos: {
        username?: string;
        email?: string;
        password?: string;
        passwordActual?: string;
    }): Observable<{ usuario: Usuario }> {
        return this.http.put<{ usuario: Usuario }>(`${this.url}/yo`, datos);
    }

    eliminarCuenta(password: string): Observable<unknown> {
        return this.http.delete(`${this.url}/yo`, { body: { password } });
    }

    listar(q: string, pagina = 1): Observable<{ usuarios: Usuario[] } & Paginado> {
        const params: Record<string, string | number> = { pagina };
        if (q) params['q'] = q;
        return this.http.get<{ usuarios: Usuario[] } & Paginado>(this.url, { params });
    }

    cambiarRol(id: string, rol: 'usuario' | 'admin'): Observable<unknown> {
        return this.http.patch(`${this.url}/${id}`, { rol });
    }

    eliminar(id: string): Observable<unknown> {
        return this.http.delete(`${this.url}/${id}`);
    }
}
