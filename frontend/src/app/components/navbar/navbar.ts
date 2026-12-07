import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
    selector: 'app-navbar',
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './navbar.html',
    styleUrl: './navbar.css'
})
export class Navbar {
    auth = inject(Auth);
    private router = inject(Router);

    logout() {
        this.auth.logout().subscribe({
            next: () => {
                this.router.navigate(['/login']);
            },
            error: () => {
                alert('Logout failed.');
            }
        });
    }
}

