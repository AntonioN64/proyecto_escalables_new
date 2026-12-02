import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AvisoService } from '../../core/aviso.service';
import { CategoriaService, DatosCategoria } from '../../core/categoria.service';
import { mensajeDeError } from '../../core/errores';
import { Categoria } from '../../core/modelos';

@Component({
    selector: 'app-admin-categorias',
    imports: [FormsModule],
    templateUrl: './admin-categorias.html',
})
export class AdminCategorias implements OnInit {
    private avisos = inject(AvisoService);
    private categoriaService = inject(CategoriaService);

    categorias = signal<Categoria[]>([]);
    cargando = signal(false);

    editandoId = signal<string | null>(null);
    form: DatosCategoria = this.formVacio();
    errorForm = signal<string | null>(null);
    guardando = signal(false);

    ngOnInit(): void {
        this.cargar();
    }

    private formVacio(): DatosCategoria {
        return { clave: '', nombre: '', descripcion: '', activa: true };
    }

    cargar(): void {
        this.cargando.set(true);
        this.categoriaService.listar().subscribe({
            next: (lista) => {
                this.categorias.set(lista);
                this.cargando.set(false);
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }

    editar(categoria: Categoria): void {
        this.editandoId.set(categoria._id);
        this.form = {
            clave: categoria.clave,
            nombre: categoria.nombre,
            descripcion: categoria.descripcion ?? '',
            activa: categoria.activa,
        };
        this.errorForm.set(null);
    }

    cancelar(): void {
        this.editandoId.set(null);
        this.form = this.formVacio();
        this.errorForm.set(null);
    }

    sugerirClave(): void {
        if (this.editandoId()) return;
        this.form.clave = this.form.nombre
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    }

    guardar(): void {
        this.errorForm.set(null);
        if (!this.form.nombre.trim() || !this.form.clave.trim()) {
            this.errorForm.set('El nombre y la clave son obligatorios.');
            return;
        }

        const id = this.editandoId();
        const peticion = id ? this.categoriaService.actualizar(id, this.form) : this.categoriaService.crear(this.form);

        this.guardando.set(true);
        peticion.subscribe({
            next: () => {
                this.avisos.exito(id ? 'Categoría actualizada.' : 'Categoría creada.');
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

    eliminar(categoria: Categoria): void {
        if (!confirm(`¿Eliminar la categoría ${categoria.nombre}?`)) return;
        this.categoriaService.eliminar(categoria._id).subscribe({
            next: () => {
                this.avisos.exito('Categoría eliminada.');
                this.cargar();
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
