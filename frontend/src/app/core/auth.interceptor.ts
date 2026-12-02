import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';
import { AvisoService } from './aviso.service';

// Agrega el token a cada petición
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const auth = inject(AuthService);
    const avisos = inject(AvisoService);

    const token = auth.token;
    const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

    return next(peticion).pipe(
        catchError((err: HttpErrorResponse) => {
            const esLogin = req.url.endsWith('/auth/login');
            if (err.status === 401 && !esLogin) {
                if (auth.autenticado()) {
                    avisos.error('Tu sesión terminó. Inicia sesión de nuevo.');
                }
                auth.logout(true);
            }
            return throwError(() => err);
        }),
    );
};
