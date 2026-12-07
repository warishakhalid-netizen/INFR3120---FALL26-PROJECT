import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface ReportRecord {
    _id?: string;
    url: string;
    lurecategory: string;
    description: string;
    riskstatus?: string;
    submissiondate?: string;
}

@Injectable({
    providedIn: 'root'
})
export class Report {
    private http = inject(HttpClient);
    private apiUrl = '/reports/api';

    getReports() {
        return this.http.get<ReportRecord[]>(this.apiUrl);
    }

    addReport(report: ReportRecord) {
        return this.http.post<ReportRecord>(this.apiUrl, report);
    }

    updateReport(id: string, report: ReportRecord) {
        return this.http.put<ReportRecord>(
            `${this.apiUrl}/${id}`, report
        );
    }

    deleteReport(id: string) {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}