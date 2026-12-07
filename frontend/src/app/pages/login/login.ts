import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
    selector: 'app-login',
    imports: [FormsModule, RouterLink],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login {
    private auth = inject(Auth);
    private router = inject(Router);

    username = '';
    password = '';
    message = signal('');

    login() {
        this.auth.login(this.username, this.password).subscribe({
            next: () => {
                this.router.navigate(['/reports']);
            },
            error: (err) => {
                this.message.set(err.error?.error || 'Login failed.');
            }
        });
    }
}

