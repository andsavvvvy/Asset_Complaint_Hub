import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { ComplaintComment } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class CommentService {

  private baseUrl = `${environment.apiUrl}/comments`;

  constructor(private http: HttpClient) {}

  getByComplaint(complaintId: number): Observable<ComplaintComment[]> {
    return this.http.get<ComplaintComment[]>(`${this.baseUrl}/complaint/${complaintId}`, { withCredentials: true });
  }

  create(data: { complaintId: number; emplId: number; message: string }): Observable<ComplaintComment> {
    return this.http.post<ComplaintComment>(this.baseUrl, data, { withCredentials: true });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, { withCredentials: true });
  }
}
