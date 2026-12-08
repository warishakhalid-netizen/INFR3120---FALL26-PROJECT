import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Report } from '../../services/report';

@Component({
    selector: 'app-dashboard',
    imports: [FormsModule],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard {
    private reportService = inject(Report);

    url = '';
    category = '';
    description = '';
    message = signal('');
    success = signal(false);

submitReport() {
    this.success.set(false);
    this.message.set('');

    if (!this.url.trim() || !this.category.trim()) {
        this.message.set('Please enter a URL and select a category.');
        return;
    }

    this.reportService.addReport({
        url: this.url,
        lurecategory: this.category,
        description: this.description
    }).subscribe({
        next: () => {
            this.success.set(true);
            this.message.set('Report submitted successfully!');
            this.url = '';
            this.category = '';
            this.description = '';
        },
        error: () => {
            this.success.set(false);
            this.message.set('Error submitting report.');
        }
    });
}
}

