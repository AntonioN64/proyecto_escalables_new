import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/auth.service';
import { AvisoService } from '../../core/aviso.service';
import { UsuarioService } from '../../core/usuario.service';
import { mensajeDeError } from '../../core/errores';
import { Usuario } from '../../core/modelos';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
    selector: 'app-admin-usuarios',
    imports: [DatePipe, FormsModule, Paginacion],
    templateUrl: './admin-usuarios.html',
})
export class AdminUsuarios implements OnInit {
    auth = inject(AuthService);
    private avisos = inject(AvisoService);
    private usuarioService = inject(UsuarioService);

    usuarios = signal<Usuario[]>([]);
    pagina = signal(1);
    paginas = signal(1);
    total = signal(0);
    cargando = signal(false);
    q = '';

    ngOnInit(): void {
        this.cargar(1);
    }

    cargar(pagina: number): void {
        this.cargando.set(true);
        this.usuarioService.listar(this.q.trim(), pagina).subscribe({
            next: (res) => {
                this.usuarios.set(res.usuarios);
                this.pagina.set(res.pagina);
                this.paginas.set(res.paginas);
                this.total.set(res.total);
                this.cargando.set(false);
            },
            error: (err) => {
                this.avisos.error(mensajeDeError(err));
                this.cargando.set(false);
            },
        });
    }

    esYo(usuario: Usuario): boolean {
        return usuario._id === this.auth.usuario()?._id;
    }

    cambiarRol(usuario: Usuario): void {
        const nuevo = usuario.rol === 'admin' ? 'usuario' : 'admin';
        if (!confirm(`¿Cambiar el rol de ${usuario.username} a ${nuevo}?`)) return;
        this.usuarioService.cambiarRol(usuario._id, nuevo).subscribe({
            next: () => {
                this.avisos.exito(`${usuario.username} ahora es ${nuevo}.`);
                this.cargar(this.pagina());
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }

    eliminar(usuario: Usuario): void {
        if (!confirm(`¿Eliminar la cuenta de ${usuario.username}? Se borrarán sus partidas y propuestas.`)) return;
        this.usuarioService.eliminar(usuario._id).subscribe({
            next: () => {
                this.avisos.exito('Usuario eliminado.');
                this.cargar(this.pagina());
            },
            error: (err) => this.avisos.error(mensajeDeError(err)),
        });
    }
}
