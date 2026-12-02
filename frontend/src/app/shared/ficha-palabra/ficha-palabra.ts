import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Ficha, LogroGanado } from '../../core/modelos';

@Component({
    selector: 'app-ficha-palabra',
    imports: [RouterLink],
    templateUrl: './ficha-palabra.html',
    styleUrl: './ficha-palabra.css',
})
export class FichaPalabra {
    ficha = input.required<Ficha>();
    ganada = input(false);
    numIntentos = input(0);
    numeroReto = input(0);
    puntos = input<number | null>(null);
    logros = input<LogroGanado[]>([]);
    esInvitado = input(false);
    esArchivo = input(false);

    cerrar = output<void>();
}
