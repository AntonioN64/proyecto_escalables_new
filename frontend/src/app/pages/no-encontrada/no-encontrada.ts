import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-no-encontrada',
    imports: [RouterLink],
    template: `
        <div class="pagina-angosta">
            <div class="tarjeta centrado">
                <h1>Página no encontrada</h1>
                <p class="texto-mut">Esta ficha no existe en nuestra enciclopedia.</p>
                <a routerLink="/" class="boton">Ir al juego</a>
            </div>
        </div>
    `,
})
export class NoEncontrada {}
