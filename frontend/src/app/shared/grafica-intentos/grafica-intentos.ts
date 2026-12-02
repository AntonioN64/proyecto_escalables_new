import { Component, computed, input } from '@angular/core';

@Component({
    selector: 'app-grafica-intentos',
    templateUrl: './grafica-intentos.html',
    styleUrl: './grafica-intentos.css',
})
export class GraficaIntentos {
    reparto = input.required<Record<string, number>>();

    barras = computed(() => {
        const reparto = this.reparto();
        const maximo = Math.max(1, ...Object.values(reparto));
        return [1, 2, 3, 4, 5, 6].map((n) => ({
            intentos: n,
            cantidad: reparto[n] || 0,
            ancho: ((reparto[n] || 0) / maximo) * 100,
        }));
    });
}
