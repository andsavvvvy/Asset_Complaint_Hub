import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { LoginRequest } from '../../../models/models';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css'],
  imports: [CommonModule, FormsModule]
})
export class AdminLoginComponent implements OnInit {

  loginInput = '';
  password = '';
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  breachMessage: string | null = null;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const breach = this.route.snapshot.queryParamMap.get('breach');
    if (breach === 'true') {
      this.breachMessage = 'Security breach detected. Unauthorized access attempt blocked.';
      this.authService.logout().subscribe();
    }
  }

  onLogin(): void {
    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const req: LoginRequest = { loginInput: this.loginInput, password: this.password };

    this.authService.login(req).subscribe({
      next: () => {
        this.authService.getCurrentUser().subscribe({
          next: me => {
            if (me.role !== 'ADMIN' && me.role !== 'DEPT_RESPONSIBLE') {
              this.authService.logout().subscribe(() => {
                this.errorMessage = 'Access denied. Admin or Department Responsible privileges required.';
                this.loading = false;
              });
              return;
            }
            this.loading = false;
            this.successMessage = 'Login successful! Redirecting…';
            setTimeout(() => this.router.navigate(['admin/dashboard/complaints']), 1000);
          },
          error: () => {
            this.authService.logout().subscribe(() => {
              this.errorMessage = 'Unable to verify account role.';
              this.loading = false;
            });
          }
        });
      },
      error: err => {
        this.loading = false;
        if (err.status === 401) this.errorMessage = 'Invalid credentials';
        else if (err.status === 403) this.errorMessage = 'Account not active or pending verification';
        else this.errorMessage = 'Login failed. Please try again later.';
      }
    });
  }
}
