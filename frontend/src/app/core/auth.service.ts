import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { API_URL } from './api';
import { RespuestaAuth, Usuario } from './modelos';

const LLAVE_TOKEN = 'culturio_token';
const LLAVE_USUARIO = 'culturio_usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);

    usuario = signal<Usuario | null>(this.leerUsuarioGuardado());

    autenticado = computed(() => this.usuario() !== null);
    esAdmin = computed(() => this.usuario()?.rol === 'admin');

    get token(): string | null {
        return localStorage.getItem(LLAVE_TOKEN);
    }

    login(email: string, password: string): Observable<RespuestaAuth> {
        return this.http
            .post<RespuestaAuth>(`${API_URL}/auth/login`, { email, password })
            .pipe(tap((res) => this.guardarSesion(res)));
    }

    registro(username: string, email: string, password: string): Observable<RespuestaAuth> {
        return this.http
            .post<RespuestaAuth>(`${API_URL}/auth/registro`, { username, email, password })
            .pipe(tap((res) => this.guardarSesion(res)));
    }

    refrescarUsuario(): void {
        if (!this.token) return;
        this.http.get<{ usuario: Usuario }>(`${API_URL}/auth/yo`).subscribe({
            next: (res) => this.actualizarUsuario(res.usuario),
            error: () => {
            },
        });
    }

    actualizarUsuario(usuario: Usuario): void {
        this.usuario.set(usuario);
        localStorage.setItem(LLAVE_USUARIO, JSON.stringify(usuario));
    }

    logout(irALogin = false): void {
        localStorage.removeItem(LLAVE_TOKEN);
        localStorage.removeItem(LLAVE_USUARIO);
        this.usuario.set(null);
        this.router.navigateByUrl(irALogin ? '/login' : '/');
    }

    private guardarSesion(res: RespuestaAuth): void {
        localStorage.setItem(LLAVE_TOKEN, res.token);
        this.actualizarUsuario(res.usuario);
    }

    private leerUsuarioGuardado(): Usuario | null {
        const texto = localStorage.getItem(LLAVE_USUARIO);
        if (!texto || !localStorage.getItem(LLAVE_TOKEN)) return null;
        try {
            return JSON.parse(texto);
        } catch {
            return null;
        }
    }
}
