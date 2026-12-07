import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
    selector: 'app-register',
    imports: [FormsModule, RouterLink],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
export class Register {
    private auth = inject(Auth);
    private router = inject(Router);

    username = '';
    email = '';
    password = '';
    message = signal('');

    register() {
        this.auth.register(
            this.username,
            this.email,
            this.password
        ).subscribe({
            next: () => {
                this.router.navigate(['/login']);
            },
            error: (err) => {
                this.message.set(err.error?.error || 'Registration failed.');
            }
        });
    }
}

