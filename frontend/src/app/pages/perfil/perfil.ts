import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { UsuarioService } from '../../core/usuario.service';
import { JuegoService } from '../../core/juego.service';
import { LogroService } from '../../core/logro.service';
import { mensajeDeError } from '../../core/errores';
import { Estadisticas, Logro, PartidaHistorial } from '../../core/modelos';
import { GraficaIntentos } from '../../shared/grafica-intentos/grafica-intentos';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
    selector: 'app-perfil',
    imports: [DatePipe, RouterLink, GraficaIntentos, Paginacion],
    templateUrl: './perfil.html',
    styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
    auth = inject(AuthService);
    private usuarioService = inject(UsuarioService);
    private juegoService = inject(JuegoService);
    private logroService = inject(LogroService);

    estadisticas = signal<Estadisticas | null>(null);
    todosLosLogros = signal<Logro[]>([]);
    partidas = signal<PartidaHistorial[]>([]);
    pagina = signal(1);
    paginas = signal(1);

    cargando = signal(true);
    error = signal<string | null>(null);

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.cargando.set(true);
        this.error.set(null);

        this.usuarioService.estadisticas().subscribe({
            next: (datos) => {
                this.estadisticas.set(datos);
                this.cargando.set(false);
            },
            error: (err) => {
                this.error.set(mensajeDeError(err));
                this.cargando.set(false);
            },
        });

        this.logroService.listar().subscribe({
            next: (logros) => this.todosLosLogros.set(logros),
            error: () => this.todosLosLogros.set([]),
        });

        this.cargarPartidas(1);
    }

    cargarPartidas(pagina: number): void {
        this.juegoService.misPartidas(pagina).subscribe({
            next: (res) => {
                this.partidas.set(res.partidas);
                this.pagina.set(res.pagina);
                this.paginas.set(res.paginas);
            },
            error: (err) => this.error.set(mensajeDeError(err)),
        });
    }

    tieneLogro(clave: string): boolean {
        return this.estadisticas()?.logros.some((l) => l.clave === clave) ?? false;
    }
}
