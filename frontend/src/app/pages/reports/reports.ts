import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Report, ReportRecord } from '../../services/report';

@Component({
    selector: 'app-reports',
    imports: [CommonModule],
    templateUrl: './reports.html',
    styleUrl: './reports.css'
})
export class Reports implements OnInit {
    private reportService = inject(Report);

    reports = signal<ReportRecord[]>([]);
    message = signal('');

    ngOnInit() {
        this.reportService.getReports().subscribe({
            next: (data) => {
                console.log('Reports received:', data);
                this.reports.set(data);
            },
            error: (err) => {
                console.error(err);
                this.message.set('Error loading reports.');
            }
        });
    }
}


