import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AvisoService } from '../../core/aviso.service';
import { PropuestaService } from '../../core/propuesta.service';
import { mensajeDeError } from '../../core/errores';
import { Propuesta } from '../../core/modelos';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
    selector: 'app-admin-propuestas',
    imports: [DatePipe, FormsModule, Paginacion],
    templateUrl: './admin-propuestas.html',
    styleUrl: './admin-propuestas.css',
})
export class AdminPropuestas implements OnInit {
    private avisos = inject(AvisoService);
    private propuestaService = inject(PropuestaService);

    estados = [
        { valor: 'pendiente', texto: 'Pendientes' },
        { valor: 'aprobada', texto: 'Aprobadas' },
        { valor: 'rechazada', texto: 'Rechazadas' },
        { valor: '', texto: 'Todas' },
    ];

    estado = signal('pendiente');
    propuestas = signal<Propuesta[]>([]);
    pagina = signal(1);
    paginas = signal(1);
    cargando = signal(false);

    comentarios: Record<string, string> = {};

    ngOnInit(): void {
        this.cargar(1);
    }

    cambiarEstado(estado: string): void {
        this.estado.set(estado);
        this.cargar(1);
    }

    cargar(pagina: number): void {
        this.cargando.set(true);
        this.propuestaService.listar(this.estado(), pagina).subscribe({
            next: (res) => {
                this.propuestas.set(res.propuestas);
                this.pagina.set(res.pagina);
                this.paginas.set(res.paginas);
                this.cargando.set(false);
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }

    autor(p: Propuesta): string {
        return typeof p.usuario === 'string' ? '' : (p.usuario?.username ?? 'cuenta eliminada');
    }

    revisar(p: Propuesta, estado: 'aprobada' | 'rechazada'): void {
        this.propuestaService.revisar(p._id, estado, this.comentarios[p._id] ?? '').subscribe({
            next: () => {
                this.avisos.exito(estado === 'aprobada' ? `${p.termino} se agregó al banco.` : 'Propuesta rechazada.');
                this.cargar(this.pagina());
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }

    eliminar(p: Propuesta): void {
        if (!confirm(`¿Eliminar la propuesta ${p.termino}?`)) return;
        this.propuestaService.eliminar(p._id).subscribe({
            next: () => {
                this.avisos.exito('Propuesta eliminada.');
                this.cargar(this.pagina());
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
