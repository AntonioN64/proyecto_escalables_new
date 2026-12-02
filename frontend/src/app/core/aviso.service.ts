import { Injectable, signal } from '@angular/core';

export interface Aviso {
    texto: string;
    tipo: 'error' | 'exito' | 'info';
}

@Injectable({ providedIn: 'root' })
export class AvisoService {
    aviso = signal<Aviso | null>(null);
    private temporizador: ReturnType<typeof setTimeout> | undefined;

    mostrar(texto: string, tipo: Aviso['tipo'] = 'info'): void {
        this.aviso.set({ texto, tipo });
        clearTimeout(this.temporizador);
        this.temporizador = setTimeout(() => this.aviso.set(null), 4000);
    }

    error(texto: string): void {
        this.mostrar(texto, 'error');
    }

    exito(texto: string): void {
        this.mostrar(texto, 'exito');
    }

    cerrar(): void {
        this.aviso.set(null);
    }
}
