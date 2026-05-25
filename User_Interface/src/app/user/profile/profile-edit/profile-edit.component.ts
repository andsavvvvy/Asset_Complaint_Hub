import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AuthService } from '../../../services/auth/auth.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { Employee } from '../../../models/models';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './profile-edit.component.html',
  styleUrls: ['./profile-edit.component.css']
})
export class ProfileEditComponent implements OnInit {

  employee: Employee | null = null;
  name = '';
  email = '';
  phone = '';
  idScan: File | null = null;
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private authService: AuthService, private employeeService: EmployeeService, private router: Router) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: me => {
        this.employeeService.getById(me.id).subscribe(e => {
          this.employee = e;
          this.name = e.name;
          this.email = e.email;
          this.phone = e.phone || '';
        });
      },
      error: () => this.router.navigate(['/login'])
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.idScan = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  submit(): void {
    if (!this.employee) return;
    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const fd = new FormData();
    fd.append('data', new Blob([JSON.stringify({ name: this.name, email: this.email, phone: this.phone })], { type: 'application/json' }));
    if (this.idScan) fd.append('idScan', this.idScan);

    const url = `http://localhost:8080/employees/${this.employee.id}`;
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    xhr.withCredentials = true;
    xhr.onload = () => {
      this.loading = false;
      if (xhr.status >= 200 && xhr.status < 300) {
        if (this.idScan) {
          this.successMessage = 'Profile updated. Since you uploaded a new ID document, your account is now pending re-approval.';
        } else {
          this.successMessage = 'Profile updated successfully.';
        }
      } else {
        this.errorMessage = 'Update failed.';
      }
    };
    xhr.onerror = () => { this.loading = false; this.errorMessage = 'Network error.'; };
    xhr.send(fd);
  }

  cancel(): void { this.router.navigate(['/profile']); }
}
