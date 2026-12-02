import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    return auth.autenticado() ? true : inject(Router).parseUrl('/login');
};

export const invitadoGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    return auth.autenticado() ? inject(Router).parseUrl('/') : true;
};

export const adminGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.autenticado()) return router.parseUrl('/login');
    return auth.esAdmin() ? true : router.parseUrl('/');
};
