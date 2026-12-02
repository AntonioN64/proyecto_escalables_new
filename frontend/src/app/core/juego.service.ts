import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from './api';
import { Intento, Paginado, PartidaHistorial, RespuestaIntento, RespuestaReto } from './modelos';

@Injectable({ providedIn: 'root' })
export class JuegoService {
    private http = inject(HttpClient);

    progresoInvitado: { retoId: string; intentos: Intento[] } | null = null;

    retoDeHoy(): Observable<RespuestaReto> {
        return this.http.get<RespuestaReto>(`${API_URL}/retos/hoy`);
    }

    enviarIntento(retoId: string, intento: string, numeroIntento?: number): Observable<RespuestaIntento> {
        return this.http.post<RespuestaIntento>(`${API_URL}/partidas/intento`, {
            retoId,
            intento,
            numeroIntento,
        });
    }

    misPartidas(pagina = 1): Observable<{ partidas: PartidaHistorial[] } & Paginado> {
        return this.http.get<{ partidas: PartidaHistorial[] } & Paginado>(`${API_URL}/partidas/mias`, {
            params: { pagina },
        });
    }
}
