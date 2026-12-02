import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_URL } from './api';
import { FilaRanking, Paginado } from './modelos';

export type Periodo = 'dia' | 'semana' | 'global';

@Injectable({ providedIn: 'root' })
export class RankingService {
    private http = inject(HttpClient);

    obtener(periodo: Periodo, pagina = 1): Observable<{ ranking: FilaRanking[] } & Paginado> {
        return this.http.get<{ ranking: FilaRanking[] } & Paginado>(`${API_URL}/ranking`, {
            params: { periodo, pagina },
        });
    }
}
