import { Component, input, output } from '@angular/core';

import { EstadoLetra } from '../../core/modelos';

@Component({
    selector: 'app-teclado',
    templateUrl: './teclado.html',
    styleUrl: './teclado.css',
})
export class Teclado {
    estados = input<Record<string, EstadoLetra>>({});
    deshabilitado = input(false);

    tecla = output<string>();

    filas = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
        ['ENVIAR', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BORRAR'],
    ];

    claseTecla(letra: string): string {
        const estado = this.estados()[letra];
        let clase = 'tecla';
        if (letra === 'ENVIAR' || letra === 'BORRAR') clase += ' tecla-ancha';
        if (estado) clase += ' ' + estado;
        return clase;
    }

    etiquetaTecla(letra: string): string {
        if (letra === 'BORRAR') return 'Borrar letra';
        if (letra === 'ENVIAR') return 'Enviar intento';
        const estado = this.estados()[letra];
        if (estado === 'correcta') return `${letra}, letra en su lugar`;
        if (estado === 'presente') return `${letra}, letra en otro lugar`;
        if (estado === 'ausente') return `${letra}, letra que no va`;
        return letra;
    }

    pulsar(letra: string): void {
        this.tecla.emit(letra);
    }
}
