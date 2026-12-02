import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/auth.service';
import { AvisoService } from '../../core/aviso.service';
import { UsuarioService } from '../../core/usuario.service';
import { mensajeDeError } from '../../core/errores';

@Component({
    selector: 'app-cuenta',
    imports: [FormsModule],
    templateUrl: './cuenta.html',
})
export class Cuenta {
    private auth = inject(AuthService);
    private avisos = inject(AvisoService);
    private usuarioService = inject(UsuarioService);

    username = this.auth.usuario()?.username ?? '';
    email = this.auth.usuario()?.email ?? '';
    passwordActual = '';
    passwordNueva = '';

    guardando = signal(false);
    errorDatos = signal<string | null>(null);

    confirmarBorrado = signal(false);
    passwordBorrado = '';
    borrando = signal(false);
    errorBorrado = signal<string | null>(null);

    pidePasswordActual(): boolean {
        return this.email.trim().toLowerCase() !== this.auth.usuario()?.email || this.passwordNueva !== '';
    }

    guardar(): void {
        this.errorDatos.set(null);

        if (this.passwordNueva && this.passwordNueva.length < 8) {
            this.errorDatos.set('La contraseña nueva debe tener al menos 8 caracteres.');
            return;
        }
        if (this.pidePasswordActual() && !this.passwordActual) {
            this.errorDatos.set('Escribe tu contraseña actual para cambiar el correo o la contraseña.');
            return;
        }

        const datos: { username: string; email: string; password?: string; passwordActual?: string } = {
            username: this.username.trim(),
            email: this.email.trim(),
        };
        if (this.passwordNueva) datos.password = this.passwordNueva;
        if (this.passwordActual) datos.passwordActual = this.passwordActual;

        this.guardando.set(true);
        this.usuarioService.actualizarCuenta(datos).subscribe({
            next: (res) => {
                this.auth.actualizarUsuario(res.usuario);
                this.passwordActual = '';
                this.passwordNueva = '';
                this.guardando.set(false);
                this.avisos.exito('Tus datos se guardaron.');
            },
            error: (err) => {
                this.errorDatos.set(mensajeDeError(err));
                this.guardando.set(false);
            },
        });
    }

    eliminar(): void {
        this.errorBorrado.set(null);
        if (!this.passwordBorrado) {
            this.errorBorrado.set('Escribe tu contraseña para confirmar.');
            return;
        }

        this.borrando.set(true);
        this.usuarioService.eliminarCuenta(this.passwordBorrado).subscribe({
            next: () => {
                this.avisos.exito('Tu cuenta fue eliminada.');
                this.auth.logout();
            },
            error: (err) => {
                this.errorBorrado.set(mensajeDeError(err));
                this.borrando.set(false);
            },
        });
    }
}
