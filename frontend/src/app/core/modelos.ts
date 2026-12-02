export type EstadoLetra = 'correcta' | 'presente' | 'ausente';

export interface Usuario {
    _id: string;
    username: string;
    email: string;
    rol: 'usuario' | 'admin';
    rachaActual: number;
    rachaMaxima: number;
    puntos: number;
    ultimaFechaJugada: string | null;
    createdAt?: string;
}

export interface RespuestaAuth {
    token: string;
    usuario: Usuario;
}

export interface Categoria {
    _id: string;
    clave: string;
    nombre: string;
    descripcion?: string;
    activa: boolean;
}

export interface Palabra {
    _id: string;
    termino: string;
    definicion: string;
    dato?: string;
    categoria: Categoria;
    activa: boolean;
    vecesUsada: number;
    ultimoUso: string | null;
}

export interface Ficha {
    termino: string;
    definicion: string;
    dato?: string;
    categoria: { clave: string; nombre: string } | null;
}

export interface Reto {
    _id: string;
    numero: number;
    fecha: string;
    palabra?: Ficha & { _id: string };
}

export interface Intento {
    palabra: string;
    resultado: EstadoLetra[];
}

export interface EstadoPartida {
    intentos: Intento[];
    numIntentos: number;
    ganada: boolean;
    terminada: boolean;
    puntos: number;
    esArchivo: boolean;
    ficha: Ficha | null;
}

export interface RespuestaReto {
    reto: Reto;
    partida: EstadoPartida | null;
}

export interface LogroGanado {
    clave: string;
    nombre: string;
    descripcion?: string;
    fecha?: string;
}

export interface RespuestaIntento {
    intento: string;
    resultado: EstadoLetra[];
    ganada: boolean;
    terminada: boolean;
    puntos?: number;
    ficha: Ficha | null;
    logrosNuevos?: LogroGanado[];
}

export interface RetoArchivo {
    _id: string;
    numero: number;
    fecha: string;
    estado: 'sin-jugar' | 'en-curso' | 'ganada' | 'perdida';
}

export interface PartidaHistorial {
    _id: string;
    reto: { _id: string; numero: number; fecha: string } | null;
    numIntentos: number;
    ganada: boolean;
    terminada: boolean;
    puntos: number;
    esArchivo: boolean;
    fecha: string;
    ficha: Ficha | null;
}

export interface Estadisticas {
    rachaActual: number;
    rachaMaxima: number;
    puntos: number;
    jugadas: number;
    ganadas: number;
    porcentajeVictorias: number;
    repartoIntentos: Record<string, number>;
    aciertosPorCategoria: { categoria: string; ganadas: number }[];
    logros: LogroGanado[];
}

export interface FilaRanking {
    posicion: number;
    username: string;
    puntos: number;
    rachaActual?: number;
    ganadas?: number;
    intentos?: number;
}

export interface Logro {
    _id: string;
    clave: string;
    nombre: string;
    descripcion?: string;
    tipo: 'racha' | 'intentos' | 'categorias' | 'propuestas';
    meta: number;
}

export interface Propuesta {
    _id: string;
    usuario: { _id: string; username: string } | string;
    termino: string;
    definicion: string;
    dato?: string;
    categoria: Categoria;
    estado: 'pendiente' | 'aprobada' | 'rechazada';
    comentarioAdmin?: string;
    createdAt: string;
}

export interface RetoAdmin {
    _id: string;
    numero: number;
    fecha: string;
    palabra: { _id: string; termino: string };
}

export interface Paginado {
    pagina: number;
    limite: number;
    total: number;
    paginas: number;
}
