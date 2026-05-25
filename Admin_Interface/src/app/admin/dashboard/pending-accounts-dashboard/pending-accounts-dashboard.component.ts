import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { EmployeeService } from '../../../services/employee/employee.service';
import { Employee, AccountStatus } from '../../../models/models';

@Component({
  selector: 'app-pending-accounts-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent, MatTableModule],
  templateUrl: './pending-accounts-dashboard.component.html',
  styleUrls: ['./pending-accounts-dashboard.component.css']
})
export class PendingAccountsDashboardComponent implements OnInit {

  employees: Employee[] = [];
  filtered: Employee[] = [];
  showPending = true;
  searchText = '';
  columns = ['name', 'email', 'department', 'role', 'actions'];

  constructor(private employeeService: EmployeeService, private router: Router) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.employeeService.getAll().subscribe(all => {
      this.employees = all;
      this.applyFilter();
    });
  }

  showPendingTab(): void { this.showPending = true; this.applyFilter(); }
  showRejectedTab(): void { this.showPending = false; this.applyFilter(); }

  applyFilter(): void {
    const q = this.searchText.toLowerCase().trim();
    const targetStatus = this.showPending ? 'PENDING' : 'REJECTED';
    this.filtered = this.employees.filter(e => {
      if (e.accountStatus !== targetStatus) return false;
      if (q) return e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q);
      return true;
    });
  }

  resetFilter(): void { this.searchText = ''; this.applyFilter(); }

  viewEmployee(e: Employee): void {
    this.router.navigate(['/admin/employees/details', e.id]);
  }

  approve(e: Employee): void {
    this.employeeService.approve(e.id).subscribe(() => {
      e.accountStatus = AccountStatus.APPROVED;
      e.isActive = true;
      this.applyFilter();
    });
  }

  reject(e: Employee): void {
    this.employeeService.reject(e.id).subscribe(() => {
      e.accountStatus = AccountStatus.REJECTED;
      this.applyFilter();
    });
  }

  deleteEmployee(e: Employee): void {
    this.employeeService.delete(e.id).subscribe(() => {
      this.employees = this.employees.filter(x => x.id !== e.id);
      this.applyFilter();
    });
  }
}
