import { HttpErrorResponse } from '@angular/common/http';

export function mensajeDeError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
        if (err.status === 0) {
            return 'No se pudo conectar con el servidor. Revisa tu conexión.';
        }
        const mensaje = err.error?.error?.mensaje;
        if (mensaje) {
            return mensaje;
        }
    }
    return 'Ocurrió un error inesperado. Intenta de nuevo.';
}

export function codigoDeError(err: unknown): string | null {
    if (err instanceof HttpErrorResponse) {
        return err.error?.error?.codigo ?? null;
    }
    return null;
}
