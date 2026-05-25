import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable, tap } from 'rxjs';
import { LoginRequest, MeResponse } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private baseUrl = `${environment.apiUrl}/auth`;
  private tokenKey = 'ach_user_token';

  constructor(private http: HttpClient) {}

  login(req: LoginRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, req).pipe(
      tap((res: any) => {
        if (res?.token) {
          sessionStorage.setItem(this.tokenKey, res.token);
        }
      })
    );
  }

  register(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, formData);
  }

  resetPassword(id: number, req: { newPassword: string }): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}/reset-password`, req);
  }

  logout(): Observable<any> {
    return this.http.post(`${this.baseUrl}/logout`, {}).pipe(
      tap(() => sessionStorage.removeItem(this.tokenKey))
    );
  }

  getCurrentUser(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.baseUrl}/me`);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  clearToken(): void {
    sessionStorage.removeItem(this.tokenKey);
  }
}
