import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { Complaint, ComplaintStats, ComplaintWorkflow } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class ComplaintService {

  private baseUrl = `${environment.apiUrl}/complaints`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(this.baseUrl, { withCredentials: true });
  }

  getById(id: number): Observable<Complaint> {
    return this.http.get<Complaint>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getByEmployee(emplId: number): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/employee/${emplId}`, { withCredentials: true });
  }

  getByAsset(assetId: number): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/asset/${assetId}`, { withCredentials: true });
  }

  getByDepartment(deptId: number): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/department/${deptId}`, { withCredentials: true });
  }

  getByStatus(status: string): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/status/${status}`, { withCredentials: true });
  }

  searchByTitle(title: string): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/search?title=${title}`, { withCredentials: true });
  }

  getWorkflow(id: number): Observable<ComplaintWorkflow[]> {
    return this.http.get<ComplaintWorkflow[]>(`${this.baseUrl}/${id}/workflow`, { withCredentials: true });
  }

  getGlobalStats(): Observable<ComplaintStats> {
    return this.http.get<ComplaintStats>(`${this.baseUrl}/stats`, { withCredentials: true });
  }

  getDepartmentStats(deptId: number): Observable<ComplaintStats> {
    return this.http.get<ComplaintStats>(`${this.baseUrl}/stats/department/${deptId}`, { withCredentials: true });
  }

  changeStatus(id: number, emplId: number, status: string): Observable<Complaint> {
    return this.http.put<Complaint>(`${this.baseUrl}/${id}/status`, { emplId, status }, { withCredentials: true });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  transferComplaints(assetId: number, newEmplId: number, changerEmplId: number): Observable<Complaint[]> {
    return this.http.put<Complaint[]>(`${this.baseUrl}/transfer`, { assetId, newEmplId, changerEmplId }, { withCredentials: true });
  }

  transferSingleComplaint(complaintId: number, newEmplId: number, changerEmplId: number): Observable<Complaint> {
    return this.http.put<Complaint>(`${this.baseUrl}/${complaintId}/transfer`, { newEmplId, changerEmplId }, { withCredentials: true });
  }
}
