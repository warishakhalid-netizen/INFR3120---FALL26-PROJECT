import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class Auth {
    private http = inject(HttpClient);
    private apiUrl = '/users';

    authenticated = signal(false);
    username = signal<string | null>(null);

    constructor() {
        this.checkStatus();
    }

    register(username: string, email: string, password: string) {
        return this.http.post(`${this.apiUrl}/register`, {
            username, email, password
        });
    }

    login(username: string, password: string) {
        return this.http.post<{username: string}>(
            `${this.apiUrl}/login`,
            { username, password }
        ).pipe(tap(data => {
            this.authenticated.set(true);
            this.username.set(data.username);
        }));
    }

    logout() {
        return this.http.post(`${this.apiUrl}/logout`, {})
            .pipe(tap(() => {
                this.authenticated.set(false);
                this.username.set(null);
            }));
    }

    checkStatus() {
        this.http.get<{
            authenticated: boolean;
            username: string | null;
        }>(`${this.apiUrl}/status`).subscribe({
            next: data => {
                this.authenticated.set(data.authenticated);
                this.username.set(data.username);
            },
            error: () => {
                this.authenticated.set(false);
                this.username.set(null);
            }
        });
    }
}


