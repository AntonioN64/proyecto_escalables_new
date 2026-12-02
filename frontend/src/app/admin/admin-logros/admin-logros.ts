import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AvisoService } from '../../core/aviso.service';
import { DatosLogro, LogroService } from '../../core/logro.service';
import { mensajeDeError } from '../../core/errores';
import { Logro } from '../../core/modelos';

@Component({
    selector: 'app-admin-logros',
    imports: [FormsModule],
    templateUrl: './admin-logros.html',
})
export class AdminLogros implements OnInit {
    private avisos = inject(AvisoService);
    private logroService = inject(LogroService);

    tipos = [
        { valor: 'racha', texto: 'Racha de días' },
        { valor: 'intentos', texto: 'Ganar en N intentos o menos' },
        { valor: 'categorias', texto: 'Ganar en N categorías' },
        { valor: 'propuestas', texto: 'N propuestas aprobadas' },
    ];

    logros = signal<Logro[]>([]);
    cargando = signal(false);

    editandoId = signal<string | null>(null);
    form: DatosLogro = this.formVacio();
    errorForm = signal<string | null>(null);
    guardando = signal(false);

    ngOnInit(): void {
        this.cargar();
    }

    private formVacio(): DatosLogro {
        return { clave: '', nombre: '', descripcion: '', tipo: 'racha', meta: 1 };
    }

    textoTipo(tipo: string): string {
        return this.tipos.find((t) => t.valor === tipo)?.texto ?? tipo;
    }

    cargar(): void {
        this.cargando.set(true);
        this.logroService.listar().subscribe({
            next: (lista) => {
                this.logros.set(lista);
                this.cargando.set(false);
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }

    editar(logro: Logro): void {
        this.editandoId.set(logro._id);
        this.form = {
            clave: logro.clave,
            nombre: logro.nombre,
            descripcion: logro.descripcion ?? '',
            tipo: logro.tipo,
            meta: logro.meta,
        };
        this.errorForm.set(null);
    }

    cancelar(): void {
        this.editandoId.set(null);
        this.form = this.formVacio();
        this.errorForm.set(null);
    }

    guardar(): void {
        this.errorForm.set(null);
        if (!this.form.clave.trim() || !this.form.nombre.trim()) {
            this.errorForm.set('La clave y el nombre son obligatorios.');
            return;
        }
        if (!this.form.meta || this.form.meta < 1) {
            this.errorForm.set('La meta debe ser al menos 1.');
            return;
        }

        const id = this.editandoId();
        const peticion = id ? this.logroService.actualizar(id, this.form) : this.logroService.crear(this.form);

        this.guardando.set(true);
        peticion.subscribe({
            next: () => {
                this.avisos.exito(id ? 'Logro actualizado.' : 'Logro creado.');
                this.guardando.set(false);
                this.cancelar();
                this.cargar();
            },
            error: (err) => {
                this.errorForm.set(mensajeDeError(err));
                this.guardando.set(false);
            },
        });
    }

    eliminar(logro: Logro): void {
        if (!confirm(`¿Eliminar el logro ${logro.nombre}? También se quitará a quienes ya lo tenían.`)) return;
        this.logroService.eliminar(logro._id).subscribe({
            next: () => {
                this.avisos.exito('Logro eliminado.');
                this.cargar();
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
