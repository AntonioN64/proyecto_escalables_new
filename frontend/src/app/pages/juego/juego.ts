import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { AuthService } from '../../core/auth.service';
import { AvisoService } from '../../core/aviso.service';
import { JuegoService } from '../../core/juego.service';
import { RetoService } from '../../core/reto.service';
import { codigoDeError, mensajeDeError } from '../../core/errores';
import { EstadoLetra, EstadoPartida, Ficha, Intento, LogroGanado, Reto, RespuestaReto } from '../../core/modelos';
import { FilaTablero, Tablero } from '../../shared/tablero/tablero';
import { Teclado } from '../../shared/teclado/teclado';
import { FichaPalabra } from '../../shared/ficha-palabra/ficha-palabra';

const MAX_INTENTOS = 6;

const PRIORIDAD: Record<EstadoLetra, number> = { ausente: 1, presente: 2, correcta: 3 };

@Component({
    selector: 'app-juego',
    imports: [DatePipe, RouterLink, Tablero, Teclado, FichaPalabra],
    templateUrl: './juego.html',
    styleUrl: './juego.css',
})
export class Juego implements OnInit, OnDestroy {
    private route = inject(ActivatedRoute);
    private juegoService = inject(JuegoService);
    private retoService = inject(RetoService);
    private avisos = inject(AvisoService);
    auth = inject(AuthService);

    retoId = this.route.snapshot.paramMap.get('id');
    esArchivo = this.retoId !== null;

    cargando = signal(true);
    errorCarga = signal<string | null>(null);
    sinReto = signal(false);

    reto = signal<Reto | null>(null);
    intentos = signal<Intento[]>([]);
    actual = signal('');
    enviando = signal(false);
    filaConError = signal(-1);

    terminada = signal(false);
    ganada = signal(false);
    ficha = signal<Ficha | null>(null);
    puntos = signal<number | null>(null);
    logrosNuevos = signal<LogroGanado[]>([]);
    mostrarFicha = signal(false);

    cuentaRegresiva = signal('');
    private intervalo: ReturnType<typeof setInterval> | undefined;

    filas = computed<FilaTablero[]>(() => {
        const filas: FilaTablero[] = this.intentos().map((intento) => ({
            letras: intento.palabra.split(''),
            resultado: intento.resultado,
        }));

        if (!this.terminada() && filas.length < MAX_INTENTOS) {
            const letras = this.actual().split('');
            while (letras.length < 5) letras.push('');
            filas.push({ letras, resultado: null });
        }

        while (filas.length < MAX_INTENTOS) {
            filas.push({ letras: ['', '', '', '', ''], resultado: null });
        }
        return filas;
    });

    estadosTeclado = computed(() => {
        const estados: Record<string, EstadoLetra> = {};
        for (const intento of this.intentos()) {
            intento.palabra.split('').forEach((letra, i) => {
                const nuevo = intento.resultado[i];
                const anterior = estados[letra];
                if (!anterior || PRIORIDAD[nuevo] > PRIORIDAD[anterior]) {
                    estados[letra] = nuevo;
                }
            });
        }
        return estados;
    });

    ngOnInit(): void {
        this.cargar();
        if (!this.esArchivo) {
            this.actualizarCuenta();
            this.intervalo = setInterval(() => this.actualizarCuenta(), 1000);
        }
    }

    ngOnDestroy(): void {
        clearInterval(this.intervalo);
    }

    cargar(): void {
        this.cargando.set(true);
        this.errorCarga.set(null);
        this.sinReto.set(false);

        const peticion: Observable<RespuestaReto> = this.retoId
            ? this.retoService.porId(this.retoId)
            : this.juegoService.retoDeHoy();

        peticion.subscribe({
            next: (res) => {
                this.reto.set(res.reto);
                if (res.partida) {
                    this.restaurarPartida(res.partida);
                } else if (!this.auth.autenticado()) {
                    this.restaurarInvitado(res.reto._id);
                }
                this.cargando.set(false);
            },
            error: (err) => {
                if (codigoDeError(err) === 'SIN_RETO') {
                    this.sinReto.set(true);
                } else {
                    this.errorCarga.set(mensajeDeError(err));
                }
                this.cargando.set(false);
            },
        });
    }

    private restaurarPartida(partida: EstadoPartida): void {
        this.intentos.set(partida.intentos);
        this.terminada.set(partida.terminada);
        this.ganada.set(partida.ganada);
        this.ficha.set(partida.ficha);
        this.puntos.set(partida.puntos);
    }

    private restaurarInvitado(retoId: string): void {
        const progreso = this.juegoService.progresoInvitado;
        if (progreso && progreso.retoId === retoId) {
            this.intentos.set(progreso.intentos);
        }
    }

    @HostListener('document:keydown', ['$event'])
    alPresionarTecla(evento: KeyboardEvent): void {
        if (this.mostrarFicha() || evento.ctrlKey || evento.metaKey || evento.altKey) return;

        if (evento.key === 'Enter') {
            evento.preventDefault();
            this.pulsar('ENVIAR');
        } else if (evento.key === 'Backspace') {
            this.pulsar('BORRAR');
        } else {
            const letra = evento.key.toUpperCase();
            if (/^[A-ZÑ]$/.test(letra)) this.pulsar(letra);
        }
    }

    pulsar(tecla: string): void {
        if (this.terminada() || this.enviando() || !this.reto()) return;

        if (tecla === 'BORRAR') {
            this.actual.update((texto) => texto.slice(0, -1));
        } else if (tecla === 'ENVIAR') {
            this.enviar();
        } else if (this.actual().length < 5) {
            this.actual.update((texto) => texto + tecla);
        }
    }

    private enviar(): void {
        const reto = this.reto();
        if (!reto) return;

        if (this.actual().length < 5) {
            this.marcarError('Faltan letras: la palabra tiene 5.');
            return;
        }

        const esInvitado = !this.auth.autenticado();
        const numeroIntento = this.intentos().length + 1;

        this.enviando.set(true);
        this.juegoService
            .enviarIntento(reto._id, this.actual(), esInvitado ? numeroIntento : undefined)
            .subscribe({
                next: (res) => {
                    this.intentos.update((lista) => [...lista, { palabra: res.intento, resultado: res.resultado }]);
                    this.actual.set('');
                    this.enviando.set(false);

                    if (esInvitado) {
                        this.juegoService.progresoInvitado = { retoId: reto._id, intentos: this.intentos() };
                    }

                    if (res.terminada) {
                        this.terminada.set(true);
                        this.ganada.set(res.ganada);
                        this.ficha.set(res.ficha);
                        this.puntos.set(res.puntos ?? null);
                        this.logrosNuevos.set(res.logrosNuevos ?? []);
                        setTimeout(() => this.mostrarFicha.set(true), 900);
                        if (!esInvitado) this.auth.refrescarUsuario();
                    }
                },
                error: (err) => {
                    this.enviando.set(false);
                    const codigo = codigoDeError(err);
                    if (codigo === 'INTENTO_INVALIDO') {
                        this.marcarError(mensajeDeError(err));
                    } else if (codigo === 'PARTIDA_TERMINADA') {
                        this.avisos.error(mensajeDeError(err));
                        this.cargar();
                    } else {
                        this.avisos.error(mensajeDeError(err));
                    }
                },
            });
    }

    private marcarError(mensaje: string): void {
        this.avisos.error(mensaje);
        this.filaConError.set(this.intentos().length);
        setTimeout(() => this.filaConError.set(-1), 450);
    }

    // Tiempo que falta para el siguiente reto
    private actualizarCuenta(): void {
        const ahora = new Date();
        const siguiente = new Date(ahora);
        siguiente.setUTCHours(6, 0, 0, 0);
        if (siguiente <= ahora) siguiente.setUTCDate(siguiente.getUTCDate() + 1);

        const segundos = Math.floor((siguiente.getTime() - ahora.getTime()) / 1000);
        const h = Math.floor(segundos / 3600);
        const m = Math.floor((segundos % 3600) / 60);
        const s = segundos % 60;
        const dosDigitos = (n: number) => String(n).padStart(2, '0');
        this.cuentaRegresiva.set(`${dosDigitos(h)}:${dosDigitos(m)}:${dosDigitos(s)}`);
    }
}
