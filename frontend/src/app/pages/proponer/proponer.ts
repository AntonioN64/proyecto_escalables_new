import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AvisoService } from '../../core/aviso.service';
import { CategoriaService } from '../../core/categoria.service';
import { PropuestaService } from '../../core/propuesta.service';
import { mensajeDeError } from '../../core/errores';
import { Categoria, Propuesta } from '../../core/modelos';

@Component({
    selector: 'app-proponer',
    imports: [FormsModule, DatePipe],
    templateUrl: './proponer.html',
    styleUrl: './proponer.css',
})
export class Proponer implements OnInit {
    private avisos = inject(AvisoService);
    private categoriaService = inject(CategoriaService);
    private propuestaService = inject(PropuestaService);

    categorias = signal<Categoria[]>([]);
    propuestas = signal<Propuesta[]>([]);

    termino = '';
    definicion = '';
    dato = '';
    categoria = '';

    intentoEnviar = signal(false);
    enviando = signal(false);
    error = signal<string | null>(null);

    ngOnInit(): void {
        this.categoriaService.listar(true).subscribe({
            next: (lista) => this.categorias.set(lista),
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
        this.cargarPropuestas();
    }

    cargarPropuestas(): void {
        this.propuestaService.mias().subscribe({
            next: (lista) => this.propuestas.set(lista),
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }

    private normalizar(texto: string): string {
        return texto
            .trim()
            .toUpperCase()
            .normalize('NFD')
            .replace(/Ñ/g, 'Ñ')
            .replace(/[̀-ͯ]/g, '');
    }

    errorTermino(): string | null {
        if (!/^[A-ZÑ]{5}$/.test(this.normalizar(this.termino))) return 'La palabra debe tener exactamente 5 letras.';
        return null;
    }

    errorDefinicion(): string | null {
        if (!this.definicion.trim()) return 'Escribe la definición.';
        if (this.definicion.length > 300) return 'Máximo 300 caracteres.';
        return null;
    }

    errorDato(): string | null {
        return this.dato.length > 300 ? 'Máximo 300 caracteres.' : null;
    }

    errorCategoria(): string | null {
        return this.categoria ? null : 'Elige una categoría.';
    }

    enviar(): void {
        this.intentoEnviar.set(true);
        this.error.set(null);
        if (this.errorTermino() || this.errorDefinicion() || this.errorDato() || this.errorCategoria()) return;

        this.enviando.set(true);
        this.propuestaService
            .crear({ termino: this.termino, definicion: this.definicion, dato: this.dato, categoria: this.categoria })
            .subscribe({
                next: () => {
                    this.avisos.exito('¡Gracias! Tu propuesta quedó en revisión.');
                    this.termino = '';
                    this.definicion = '';
                    this.dato = '';
                    this.categoria = '';
                    this.intentoEnviar.set(false);
                    this.enviando.set(false);
                    this.cargarPropuestas();
                },
                error: (err) => {
                    this.error.set(mensajeDeError(err));
                    this.enviando.set(false);
                },
            });
    }

    cancelar(propuesta: Propuesta): void {
        if (!confirm(`¿Cancelar la propuesta ${propuesta.termino}?`)) return;
        this.propuestaService.cancelar(propuesta._id).subscribe({
            next: () => {
                this.avisos.exito('Propuesta cancelada.');
                this.cargarPropuestas();
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
