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
}
