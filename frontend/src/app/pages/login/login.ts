import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { mensajeDeError } from '../../core/errores';

@Component({
    selector: 'app-login',
    imports: [FormsModule, RouterLink],
    templateUrl: './login.html',
})
export class Login {
    private auth = inject(AuthService);
    private router = inject(Router);

    email = '';
    password = '';

    intentoEnviar = signal(false);
    enviando = signal(false);
    error = signal<string | null>(null);

    entrar(): void {
        this.intentoEnviar.set(true);
        this.error.set(null);
        if (!this.email.trim() || !this.password) return;

        this.enviando.set(true);
        this.auth.login(this.email.trim(), this.password).subscribe({
            next: () => this.router.navigateByUrl('/'),
            error: (err) => {
                this.error.set(mensajeDeError(err));
                this.enviando.set(false);
            },
        });
    }
}
