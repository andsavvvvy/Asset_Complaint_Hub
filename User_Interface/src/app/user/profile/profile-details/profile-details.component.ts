import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AuthService } from '../../../services/auth/auth.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { Employee } from '../../../models/models';

@Component({
  selector: 'app-profile-details',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent],
  templateUrl: './profile-details.component.html',
  styleUrls: ['./profile-details.component.css']
})
export class ProfileDetailsComponent implements OnInit {

  employee: Employee | null = null;
  isLoading = true;
  showPasswordModal = false;

  constructor(private authService: AuthService, private employeeService: EmployeeService, private router: Router) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: me => {
        this.employeeService.getById(me.id).subscribe({
          next: e => { this.employee = e; this.isLoading = false; },
          error: () => this.forceLogout()
        });
      },
      error: () => this.forceLogout()
    });
  }

  private forceLogout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login'])
    });
  }

  editProfile(): void { this.router.navigate(['/profile/edit']); }

  changePassword(): void {
    this.showPasswordModal = true;
  }

  confirmPasswordChange(): void {
    this.showPasswordModal = false;
    if (!this.employee) return;
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/pending', this.employee!.email]),
      error: () => this.router.navigate(['/pending', this.employee!.email])
    });
  }

  downloadIdScan(): void {
    if (!this.employee) return;
    this.employeeService.downloadIdScan(this.employee.id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'id-scan.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
