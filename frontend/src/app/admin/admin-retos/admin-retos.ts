import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AvisoService } from '../../core/aviso.service';
import { PalabraService } from '../../core/palabra.service';
import { RetoService } from '../../core/reto.service';
import { mensajeDeError } from '../../core/errores';
import { Palabra, RetoAdmin } from '../../core/modelos';

interface DiaCalendario {
    fecha: string;
    dia: number;
    reto: RetoAdmin | undefined;
}

function aTexto(anio: number, mes: number, dia: number): string {
    return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

@Component({
    selector: 'app-admin-retos',
    imports: [DatePipe, FormsModule],
    templateUrl: './admin-retos.html',
    styleUrl: './admin-retos.css',
})
export class AdminRetos implements OnInit {
    private avisos = inject(AvisoService);
    private retoService = inject(RetoService);
    private palabraService = inject(PalabraService);

    nombresDias = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

    anio = signal(new Date().getFullYear());
    mes = signal(new Date().getMonth());
    retos = signal<RetoAdmin[]>([]);
    cargando = signal(false);

    seleccionada = signal<string | null>(null);

    busqueda = '';
    sugerencias = signal<Palabra[]>([]);
    palabraElegida = signal<Palabra | null>(null);
    private temporizadorBusqueda: ReturnType<typeof setTimeout> | undefined;
    guardando = signal(false);

    tituloMes = computed(() => new Date(this.anio(), this.mes(), 1));

    dias = computed<(DiaCalendario | null)[]>(() => {
        const anio = this.anio();
        const mes = this.mes();
        const totalDias = new Date(anio, mes + 1, 0).getDate();
        const primerDia = (new Date(anio, mes, 1).getDay() + 6) % 7;

        const lista: (DiaCalendario | null)[] = [];
        for (let i = 0; i < primerDia; i++) lista.push(null);
        for (let d = 1; d <= totalDias; d++) {
            const fecha = aTexto(anio, mes, d);
            lista.push({ fecha, dia: d, reto: this.retos().find((r) => r.fecha.slice(0, 10) === fecha) });
        }
        return lista;
    });

    retoSeleccionado = computed(() => {
        const fecha = this.seleccionada();
        return fecha ? this.retos().find((r) => r.fecha.slice(0, 10) === fecha) : undefined;
    });

    ngOnInit(): void {
        this.cargarMes();
    }

    cargarMes(): void {
        const desde = aTexto(this.anio(), this.mes(), 1);
        const hasta = aTexto(this.anio(), this.mes(), new Date(this.anio(), this.mes() + 1, 0).getDate());
        this.cargando.set(true);
        this.retoService.listar(desde, hasta).subscribe({
            next: (res) => {
                this.retos.set(res.retos);
                this.cargando.set(false);
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }

    cambiarMes(delta: number): void {
        const fecha = new Date(this.anio(), this.mes() + delta, 1);
        this.anio.set(fecha.getFullYear());
        this.mes.set(fecha.getMonth());
        this.seleccionada.set(null);
        this.cargarMes();
    }

    seleccionar(dia: DiaCalendario): void {
        this.seleccionada.set(dia.fecha);
        this.limpiarBusqueda();
    }

    buscar(): void {
        clearTimeout(this.temporizadorBusqueda);
        this.palabraElegida.set(null);
        const texto = this.busqueda.trim();
        if (texto.length < 1) {
            this.sugerencias.set([]);
            return;
        }
        this.temporizadorBusqueda = setTimeout(() => {
            this.palabraService.listar({ q: texto, limite: 8 }).subscribe({
                next: (res) => this.sugerencias.set(res.palabras.filter((p) => p.activa)),
                error: (err) => this.avisos.error(mensajeDeError(err)),
            });
        }, 250);
    }

    elegir(palabra: Palabra): void {
        this.palabraElegida.set(palabra);
        this.busqueda = palabra.termino;
        this.sugerencias.set([]);
    }

    limpiarBusqueda(): void {
        this.busqueda = '';
        this.sugerencias.set([]);
        this.palabraElegida.set(null);
    }

    guardar(): void {
        const fecha = this.seleccionada();
        const palabra = this.palabraElegida();
        if (!fecha || !palabra) {
            this.avisos.error('Elige una palabra de la lista.');
            return;
        }

        const reto = this.retoSeleccionado();
        const peticion = reto
            ? this.retoService.actualizar(reto._id, { palabra: palabra._id })
            : this.retoService.crear(fecha, palabra._id);

        this.guardando.set(true);
        peticion.subscribe({
            next: () => {
                this.avisos.exito(reto ? 'Reto actualizado.' : 'Reto programado.');
                this.guardando.set(false);
                this.limpiarBusqueda();
                this.cargarMes();
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.guardando.set(false);
            },
        });
    }

    eliminar(reto: RetoAdmin): void {
        if (!confirm(`¿Eliminar el reto n.º ${reto.numero}?`)) return;
        this.retoService.eliminar(reto._id).subscribe({
            next: () => {
                this.avisos.exito('Reto eliminado.');
                this.cargarMes();
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
