import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { EmployeeService } from '../../../services/employee/employee.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  collapsed = false;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: me => {
        this.employeeService.getById(me.id).subscribe({
          next: emp => {
            if (emp.role !== 'ADMIN' && emp.role !== 'DEPT_RESPONSIBLE') {
              this.forceLogout();
            }
          },
          error: () => this.forceLogout()
        });
      },
      error: () => this.forceLogout()
    });
  }

  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }

  private forceLogout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login'], { queryParams: { breach: 'true' } }),
      error: () => this.router.navigate(['/login'], { queryParams: { breach: 'true' } })
    });
  }
}
