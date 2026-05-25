import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../../services/employee/employee.service';
import { AuthService } from '../../../services/auth/auth.service';
import { Employee } from '../../../models/models';

@Component({
  selector: 'app-pending',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pending-account.component.html',
  styleUrls: ['./pending-account.component.css']
})
export class PendingAccountComponent implements OnInit {

  mode: 'INFO' | 'RESET' = 'INFO';
  identifierParam: string | null = null;
  identifierInput = '';
  employee: Employee | null = null;
  newPassword = '';
  confirmPassword = '';
  loading = false;
  errorMessage: string | null = null;
  showConfirmModal = false;
  showErrorModal = false;
  modalErrorMessage = '';

  constructor(private route: ActivatedRoute, private router: Router, private employeeService: EmployeeService, private authService: AuthService) {}

  ngOnInit(): void {
    this.identifierParam = this.route.snapshot.paramMap.get('identifier');
    if (!this.identifierParam) { this.mode = 'INFO'; return; }
    this.mode = 'RESET';
    if (this.identifierParam !== 'forgot') {
      this.identifierInput = this.identifierParam;
      this.lookupEmployee();
    }
  }

  lookupEmployee(): void {
    if (!this.identifierInput) return;
    this.loading = true;
    this.errorMessage = null;
    this.employeeService.getByIdentifier(this.identifierInput).subscribe({
      next: e => { this.employee = e; this.loading = false; },
      error: () => { this.employee = null; this.loading = false; this.errorMessage = 'Account does not exist.'; }
    });
  }

  submit(): void {
    this.errorMessage = null;
    if (!this.identifierInput) { this.errorMessage = 'Email or name is required.'; return; }
    if (!this.employee) { this.lookupEmployee(); return; }
    if (!this.newPassword || !this.confirmPassword) { this.errorMessage = 'All fields are required.'; return; }
    if (this.newPassword !== this.confirmPassword) { this.errorMessage = 'Passwords do not match.'; return; }
    this.showConfirmModal = true;
  }

  confirmReset(): void {
    if (!this.employee) return;
    this.showConfirmModal = false;
    this.loading = true;
    this.authService.resetPassword(this.employee.id, { newPassword: this.newPassword }).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/login']); },
      error: err => {
        this.loading = false;
        this.modalErrorMessage = err?.error?.error || 'Password reset is not allowed for this account.';
        this.showErrorModal = true;
      }
    });
  }

  goToLogin(): void { this.router.navigate(['/login']); }
  closeErrorModal(): void { this.showErrorModal = false; this.modalErrorMessage = ''; }
}
