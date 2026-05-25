import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { DepartmentService } from '../../../services/department/department.service';
import { Department } from '../../../models/models';

@Component({
  selector: 'app-user-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-register.component.html',
  styleUrls: ['./user-register.component.css']
})
export class UserRegisterComponent implements OnInit {

  model = { name: '', email: '', phone: '', password: '', confirmPassword: '', deptId: null as number | null };
  idScan: File | null = null;
  departments: Department[] = [];
  loading = false;
  errorMessage: string | null = null;
  passwordMismatch = false;
  showSuccessModal = false;
  showDuplicateModal = false;

  constructor(private authService: AuthService, private departmentService: DepartmentService, private router: Router) {}

  ngOnInit(): void {
    this.departmentService.getAll().subscribe(d => this.departments = d);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.idScan = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  submit(form: NgForm): void {
    this.errorMessage = null;
    this.passwordMismatch = false;

    if (form.invalid || !this.idScan || !this.model.deptId) {
      Object.values(form.controls).forEach(c => c.markAsTouched());
      return;
    }

    if (this.model.password !== this.model.confirmPassword) {
      this.passwordMismatch = true;
      return;
    }

    this.loading = true;

    const fd = new FormData();
    fd.append('employee', JSON.stringify({
      name: this.model.name,
      email: this.model.email,
      phone: this.model.phone,
      password: this.model.password,
      deptId: this.model.deptId
    }));
    fd.append('idScan', this.idScan);

    this.authService.register(fd).subscribe({
      next: () => { this.loading = false; this.showSuccessModal = true; },
      error: err => {
        this.loading = false;
        if (err.status === 409) this.showDuplicateModal = true;
        else this.errorMessage = 'Registration failed. Please try again.';
      }
    });
  }

  goToLogin(): void { this.showSuccessModal = false; this.router.navigate(['/login']); }
  closeDuplicateModal(): void { this.showDuplicateModal = false; }
  cancel(): void { this.router.navigate(['/login']); }
}
