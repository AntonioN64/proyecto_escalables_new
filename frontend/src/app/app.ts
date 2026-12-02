import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth.service';
import { AvisoService } from './core/aviso.service';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './app.html',
    styleUrl: './app.css',
})
export class App {
    auth = inject(AuthService);
    avisos = inject(AvisoService);

    menuAbierto = signal(false);

    alternarMenu(): void {
        this.menuAbierto.update((abierto) => !abierto);
    }

    cerrarMenu(): void {
        this.menuAbierto.set(false);
    }

    salir(): void {
        this.cerrarMenu();
        this.auth.logout();
    }
}
