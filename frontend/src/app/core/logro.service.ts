import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { API_URL } from './api';
import { Logro } from './modelos';

export interface DatosLogro {
    clave: string;
    nombre: string;
    descripcion: string;
    tipo: string;
    meta: number;
}

@Injectable({ providedIn: 'root' })
export class LogroService {
    private http = inject(HttpClient);
    private url = `${API_URL}/logros`;

    listar(): Observable<Logro[]> {
        return this.http.get<{ logros: Logro[] }>(this.url).pipe(map((res) => res.logros));
    }

    crear(datos: DatosLogro): Observable<unknown> {
        return this.http.post(this.url, datos);
    }

    actualizar(id: string, datos: DatosLogro): Observable<unknown> {
        return this.http.put(`${this.url}/${id}`, datos);
    }

    eliminar(id: string): Observable<unknown> {
        return this.http.delete(`${this.url}/${id}`);
    }
}
