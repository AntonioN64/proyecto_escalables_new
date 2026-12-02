import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { RetoService } from '../../core/reto.service';
import { mensajeDeError } from '../../core/errores';
import { RetoArchivo } from '../../core/modelos';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
    selector: 'app-archivo',
    imports: [DatePipe, RouterLink, Paginacion],
    templateUrl: './archivo.html',
    styleUrl: './archivo.css',
})
export class Archivo implements OnInit {
    private retoService = inject(RetoService);

    retos = signal<RetoArchivo[]>([]);
    pagina = signal(1);
    paginas = signal(1);
    cargando = signal(true);
    error = signal<string | null>(null);

    textos: Record<RetoArchivo['estado'], string> = {
        'sin-jugar': 'Sin jugar',
        'en-curso': 'En curso',
        ganada: 'Ganada',
        perdida: 'Perdida',
    };

    ngOnInit(): void {
        this.cargar(1);
    }

    cargar(pagina: number): void {
        this.cargando.set(true);
        this.error.set(null);
        this.retoService.archivo(pagina).subscribe({
            next: (res) => {
                this.retos.set(res.retos);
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
