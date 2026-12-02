import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-admin-layout',
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    template: `
        <div class="pagina">
            <h1>Administración</h1>
            <nav class="subnav" aria-label="Secciones de administración">
                <a routerLink="retos" routerLinkActive="activo">Retos</a>
                <a routerLink="palabras" routerLinkActive="activo">Palabras</a>
                <a routerLink="categorias" routerLinkActive="activo">Categorías</a>
                <a routerLink="logros" routerLinkActive="activo">Logros</a>
                <a routerLink="propuestas" routerLinkActive="activo">Propuestas</a>
                <a routerLink="usuarios" routerLinkActive="activo">Usuarios</a>
            </nav>
            <router-outlet />
        </div>
    `,
    styles: `
        .subnav {
            display: flex;
            gap: 0.4rem;
            overflow-x: auto;
            margin-bottom: 1rem;
            padding-bottom: 0.25rem;
        }

        .subnav a {
            flex-shrink: 0;
            padding: 0.4rem 0.8rem;
            border: 1px solid var(--linea);
            border-radius: 999px;
            color: var(--tinta);
            text-decoration: none;
            font-weight: 600;
            background: var(--papel2);
        }

        .subnav a.activo {
            background: var(--anil);
            border-color: var(--anil);
            color: #fff;
        }
    `,
})
export class AdminLayout {}
