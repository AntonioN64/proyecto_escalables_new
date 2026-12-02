import { Component, input } from '@angular/core';

import { EstadoLetra } from '../../core/modelos';

export interface FilaTablero {
    letras: string[];
    resultado: EstadoLetra[] | null;
}

const DESCRIPCION: Record<EstadoLetra, string> = {
    correcta: 'letra en su lugar',
    presente: 'letra en otro lugar',
    ausente: 'letra que no va',
};

@Component({
    selector: 'app-tablero',
    templateUrl: './tablero.html',
    styleUrl: './tablero.css',
})
export class Tablero {
    filas = input.required<FilaTablero[]>();
    filaConError = input(-1);

    claseCasilla(fila: FilaTablero, i: number): string {
        if (fila.resultado) return 'casilla ' + fila.resultado[i];
        return fila.letras[i] ? 'casilla llena' : 'casilla';
    }

    etiqueta(fila: FilaTablero, i: number): string {
        const letra = fila.letras[i];
        if (!letra) return 'casilla vacía';
        if (!fila.resultado) return letra;
        return `${letra}, ${DESCRIPCION[fila.resultado[i]]}`;
    }
}
