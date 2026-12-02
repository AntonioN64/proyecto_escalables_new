import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { AvisoService } from '../../core/aviso.service';
import { mensajeDeError } from '../../core/errores';

@Component({
    selector: 'app-registro',
    imports: [FormsModule, RouterLink],
    templateUrl: './registro.html',
})
export class Registro {
    private auth = inject(AuthService);
    private avisos = inject(AvisoService);
    private router = inject(Router);

    username = '';
    email = '';
    password = '';
    confirmar = '';

    intentoEnviar = signal(false);
    enviando = signal(false);
    error = signal<string | null>(null);

    errorUsername(): string | null {
        const valor = this.username.trim().toLowerCase();
        if (!valor) return 'Escribe un nombre de usuario.';
        if (valor.length < 3 || valor.length > 20) return 'Debe tener entre 3 y 20 caracteres.';
        if (!/^[a-z0-9_.]+$/.test(valor)) return 'Solo letras sin acentos, números, punto y guion bajo.';
        return null;
    }

    errorEmail(): string | null {
        if (!this.email.trim()) return 'Escribe tu correo.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) return 'El correo no tiene un formato válido.';
        return null;
    }

    errorPassword(): string | null {
        if (this.password.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
        return null;
    }

    errorConfirmar(): string | null {
        if (this.confirmar !== this.password) return 'Las contraseñas no coinciden.';
        return null;
    }

    crearCuenta(): void {
        this.intentoEnviar.set(true);
        this.error.set(null);
        if (this.errorUsername() || this.errorEmail() || this.errorPassword() || this.errorConfirmar()) return;

        this.enviando.set(true);
        this.auth.registro(this.username.trim(), this.email.trim(), this.password).subscribe({
            next: () => {
                this.avisos.exito('¡Bienvenido a Cultur.io!');
                this.router.navigateByUrl('/');
            },
            error: (err) => {
                this.error.set(mensajeDeError(err));
                this.enviando.set(false);
            },
        });
    }
}
