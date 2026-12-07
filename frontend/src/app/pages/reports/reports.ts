import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Report, ReportRecord } from '../../services/report';
import { Auth } from '../../services/auth';


@Component({
    selector: 'app-reports',
    imports: [CommonModule, FormsModule],
    templateUrl: './reports.html',
    styleUrl: './reports.css'
})
export class Reports implements OnInit {
    private reportService = inject(Report);
    auth = inject(Auth);

    reports = signal<ReportRecord[]>([]);
    message = signal('');
    editingReport: ReportRecord | null = null;

    ngOnInit() {
        this.loadReports();
    }

    loadReports() {
        this.reportService.getReports().subscribe({
            next: (data) => this.reports.set(data),
            error: () => this.message.set('Error loading reports.')
        });
    }

    editReport(report: ReportRecord) {
        this.editingReport = { ...report };
    }

    cancelEdit() {
        this.editingReport = null;
    }

    saveReport() {
        if (!this.editingReport?._id) return;

        this.reportService.updateReport(
            this.editingReport._id,
            this.editingReport
        ).subscribe({
            next: () => {
                this.message.set('Report updated successfully.');
                this.editingReport = null;
                this.loadReports();
            },
            error: (err) => {
                this.message.set(err.error?.error || 'Update failed.');
            }
        });
    }

    deleteReport(id: string) {
        if (!confirm('Are you sure you want to delete this report?')) return;

        this.reportService.deleteReport(id).subscribe({
            next: () => {
                this.message.set('Report deleted successfully.');
                this.loadReports();
            },
            error: (err) => {
                console.error(err);
                alert(err.status + ': ' + (err.error?.error || err.message));
            }
            
        });
}
}