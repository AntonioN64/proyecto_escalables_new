import { Routes } from '@angular/router';

import { adminGuard, authGuard, invitadoGuard } from './core/guards';
import { Juego } from './pages/juego/juego';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Perfil } from './pages/perfil/perfil';
import { Cuenta } from './pages/cuenta/cuenta';
import { Ranking } from './pages/ranking/ranking';
import { Archivo } from './pages/archivo/archivo';
import { Proponer } from './pages/proponer/proponer';
import { NoEncontrada } from './pages/no-encontrada/no-encontrada';
import { AdminLayout } from './admin/admin-layout/admin-layout';
import { AdminRetos } from './admin/admin-retos/admin-retos';
import { AdminPalabras } from './admin/admin-palabras/admin-palabras';
import { AdminCategorias } from './admin/admin-categorias/admin-categorias';
import { AdminLogros } from './admin/admin-logros/admin-logros';
import { AdminPropuestas } from './admin/admin-propuestas/admin-propuestas';
import { AdminUsuarios } from './admin/admin-usuarios/admin-usuarios';

export const routes: Routes = [
    { path: '', component: Juego, title: 'Cultur.io' },
    { path: 'login', component: Login, canActivate: [invitadoGuard], title: 'Iniciar sesión · Cultur.io' },
    { path: 'registro', component: Registro, canActivate: [invitadoGuard], title: 'Crear cuenta · Cultur.io' },
    { path: 'perfil', component: Perfil, canActivate: [authGuard], title: 'Perfil · Cultur.io' },
    { path: 'cuenta', component: Cuenta, canActivate: [authGuard], title: 'Mi cuenta · Cultur.io' },
    { path: 'ranking', component: Ranking, title: 'Ranking · Cultur.io' },
    { path: 'archivo', component: Archivo, canActivate: [authGuard], title: 'Archivo · Cultur.io' },
    { path: 'archivo/:id', component: Juego, canActivate: [authGuard], title: 'Archivo · Cultur.io' },
    { path: 'proponer', component: Proponer, canActivate: [authGuard], title: 'Proponer palabra · Cultur.io' },
    {
        path: 'admin',
        component: AdminLayout,
        canActivate: [adminGuard],
        children: [
            { path: '', redirectTo: 'retos', pathMatch: 'full' },
            { path: 'retos', component: AdminRetos, title: 'Retos · Admin' },
            { path: 'palabras', component: AdminPalabras, title: 'Palabras · Admin' },
            { path: 'categorias', component: AdminCategorias, title: 'Categorías · Admin' },
            { path: 'logros', component: AdminLogros, title: 'Logros · Admin' },
            { path: 'propuestas', component: AdminPropuestas, title: 'Propuestas · Admin' },
            { path: 'usuarios', component: AdminUsuarios, title: 'Usuarios · Admin' },
        ],
    },
    { path: '**', component: NoEncontrada, title: 'No encontrada · Cultur.io' },
];
