import { Component, OnInit, inject, signal } from '@angular/core';

import { AuthService } from '../../core/auth.service';
import { Periodo, RankingService } from '../../core/ranking.service';
import { mensajeDeError } from '../../core/errores';
import { FilaRanking } from '../../core/modelos';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
    selector: 'app-ranking',
    imports: [Paginacion],
    templateUrl: './ranking.html',
    styleUrl: './ranking.css',
})
export class Ranking implements OnInit {
    auth = inject(AuthService);
    private rankingService = inject(RankingService);

    periodos: { valor: Periodo; texto: string }[] = [
        { valor: 'dia', texto: 'Hoy' },
        { valor: 'semana', texto: 'Semana' },
        { valor: 'global', texto: 'Global' },
    ];

    periodo = signal<Periodo>('global');
    filas = signal<FilaRanking[]>([]);
    pagina = signal(1);
    paginas = signal(1);
    cargando = signal(true);
    error = signal<string | null>(null);

    ngOnInit(): void {
        this.cargar(1);
    }

    cambiarPeriodo(periodo: Periodo): void {
        this.periodo.set(periodo);
        this.cargar(1);
    }

    cargar(pagina: number): void {
        this.cargando.set(true);
        this.error.set(null);
        this.rankingService.obtener(this.periodo(), pagina).subscribe({
            next: (res) => {
                this.filas.set(res.ranking);
                this.pagina.set(res.pagina);
                this.paginas.set(res.paginas);
                this.cargando.set(false);
            },
            error: (err) => {
                this.error.set(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }
}
