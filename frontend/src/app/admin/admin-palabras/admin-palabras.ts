import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AvisoService } from '../../core/aviso.service';
import { CategoriaService } from '../../core/categoria.service';
import { DatosPalabra, PalabraService } from '../../core/palabra.service';
import { mensajeDeError } from '../../core/errores';
import { Categoria, Palabra } from '../../core/modelos';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
    selector: 'app-admin-palabras',
    imports: [FormsModule, Paginacion],
    templateUrl: './admin-palabras.html',
})
export class AdminPalabras implements OnInit {
    private avisos = inject(AvisoService);
    private palabraService = inject(PalabraService);
    private categoriaService = inject(CategoriaService);

    categorias = signal<Categoria[]>([]);
    palabras = signal<Palabra[]>([]);
    pagina = signal(1);
    paginas = signal(1);
    total = signal(0);
    cargando = signal(false);

    q = '';
    filtroCategoria = '';

    formularioAbierto = signal(false);
    editandoId = signal<string | null>(null);
    form: DatosPalabra = this.formVacio();
    errorForm = signal<string | null>(null);
    guardando = signal(false);

    ngOnInit(): void {
        this.categoriaService.listar().subscribe({
            next: (lista) => this.categorias.set(lista),
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
        this.cargar(1);
    }

    private formVacio(): DatosPalabra {
        return { termino: '', definicion: '', dato: '', categoria: '', activa: true };
    }

    cargar(pagina: number): void {
        this.cargando.set(true);
        this.palabraService.listar({ q: this.q.trim(), categoria: this.filtroCategoria, pagina }).subscribe({
            next: (res) => {
                this.palabras.set(res.palabras);
                this.pagina.set(res.pagina);
                this.paginas.set(res.paginas);
                this.total.set(res.total);
                this.cargando.set(false);
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }

    nueva(): void {
        this.editandoId.set(null);
        this.form = this.formVacio();
        this.errorForm.set(null);
        this.formularioAbierto.set(true);
    }

    editar(palabra: Palabra): void {
        this.editandoId.set(palabra._id);
        this.form = {
            termino: palabra.termino,
            definicion: palabra.definicion,
            dato: palabra.dato ?? '',
            categoria: palabra.categoria?._id ?? '',
            activa: palabra.activa,
        };
        this.errorForm.set(null);
        this.formularioAbierto.set(true);
    }

    cerrarFormulario(): void {
        this.formularioAbierto.set(false);
    }

    guardar(): void {
        this.errorForm.set(null);
        if (!this.form.termino.trim() || !this.form.definicion.trim() || !this.form.categoria) {
            this.errorForm.set('La palabra, la definición y la categoría son obligatorias.');
            return;
        }

        const id = this.editandoId();
        const peticion = id ? this.palabraService.actualizar(id, this.form) : this.palabraService.crear(this.form);

        this.guardando.set(true);
        peticion.subscribe({
            next: () => {
                this.avisos.exito(id ? 'Palabra actualizada.' : 'Palabra agregada.');
                this.guardando.set(false);
                this.formularioAbierto.set(false);
                this.cargar(this.pagina());
            },
            error: (err) => {
                this.errorForm.set(mensajeDeError(err));
                this.guardando.set(false);
            },
        });
    }

    eliminar(palabra: Palabra): void {
        if (!confirm(`¿Eliminar la palabra ${palabra.termino}?`)) return;
        this.palabraService.eliminar(palabra._id).subscribe({
            next: () => {
                this.avisos.exito('Palabra eliminada.');
                this.cargar(this.pagina());
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
