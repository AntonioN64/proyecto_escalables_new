import { Component, input, output } from '@angular/core';

@Component({
    selector: 'app-paginacion',
    template: `
        @if (paginas() > 1) {
            <nav class="paginacion" aria-label="Paginación">
                <button
                    type="button"
                    class="boton boton-secundario boton-chico"
                    [disabled]="pagina() <= 1"
                    (click)="cambiar.emit(pagina() - 1)"
                >
                    Anterior
                </button>
                <span>Página {{ pagina() }} de {{ paginas() }}</span>
                <button
                    type="button"
                    class="boton boton-secundario boton-chico"
                    [disabled]="pagina() >= paginas()"
                    (click)="cambiar.emit(pagina() + 1)"
                >
                    Siguiente
                </button>
            </nav>
        }
    `,
    styles: `
        .paginacion {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1rem;
            margin: 1rem 0;
        }
    `,
})
export class Paginacion {
    pagina = input(1);
    paginas = input(1);
    cambiar = output<number>();
}
