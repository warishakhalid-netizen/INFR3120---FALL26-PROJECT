import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

//Makes the authentication service available throughout Angular
@Injectable({
    providedIn: 'root'
})
export class Auth {
    // Used to send HTTP requests to the backend
    private http = inject(HttpClient);
    private apiUrl = '/users';

    // Keeps track of the user's login status and username
    authenticated = signal(false);
    username = signal<string | null>(null);

    // Checks if the user is already logged in when the service starts
    constructor() {
        this.checkStatus();
    }
    // Sends the user's registration details to the backend
    register(username: string, email: string, password: string) {
        return this.http.post(`${this.apiUrl}/register`, {
            username, email, password
        });
    }

    // Sends the login credentials to the backend for verification
    login(username: string, password: string) {
        return this.http.post<{username: string}>(
            `${this.apiUrl}/login`,
            { username, password }
        // Updates the login status after a successful response
        ).pipe(tap(data => {
            this.authenticated.set(true);
            this.username.set(data.username);
        }));
    }
    // Sends a logout request and clears the user's login information
    logout() {
        return this.http.post(`${this.apiUrl}/logout`, {})
            .pipe(tap(() => {
                this.authenticated.set(false);
                this.username.set(null);
            }));
    }

    // Checks the backend to see if the user's session is still active
    checkStatus() {
        this.http.get<{
            authenticated: boolean;
            username: string | null;
        }>(`${this.apiUrl}/status`).subscribe({
            // Updates Angular with the current login status
            next: data => {
                this.authenticated.set(data.authenticated);
                this.username.set(data.username);
            },
            // Treats the user as logged out if the request fails
            error: () => {
                this.authenticated.set(false);
                this.username.set(null);
            }
        });
    }
}


