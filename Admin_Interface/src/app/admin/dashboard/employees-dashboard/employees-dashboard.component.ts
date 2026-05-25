import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { EmployeeService } from '../../../services/employee/employee.service';
import { DepartmentService } from '../../../services/department/department.service';
import { AssetService } from '../../../services/asset/asset.service';
import { Employee, Department, Asset } from '../../../models/models';

@Component({
  selector: 'app-employees-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, HeaderComponent, SidebarComponent],
  templateUrl: './employees-dashboard.component.html',
  styleUrls: ['./employees-dashboard.component.css']
})
export class EmployeesDashboardComponent implements OnInit {

  activeTab = 'employees';

  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  pagedEmployees: Employee[] = [];
  emplSearch = '';
  emplPageSize = 10;
  emplPageIndex = 0;
  emplColumns = ['name', 'email', 'department', 'role', 'status', 'actions'];

  departments: Department[] = [];
  deptColumns = ['name', 'responsible', 'actions'];

  assets: Asset[] = [];
  filteredAssets: Asset[] = [];
  pagedAssets: Asset[] = [];
  assetSearch = '';
  assetPageSize = 10;
  assetPageIndex = 0;
  assetColumns = ['name', 'serialNumber', 'employee', 'actions'];

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private assetService: AssetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.employeeService.getAll().subscribe(e => {
      this.employees = e.filter(x => x.accountStatus === 'APPROVED');
      this.filterEmployees();
    });
    this.departmentService.getAll().subscribe(d => this.departments = d);
    this.assetService.getAll().subscribe(a => { this.assets = a; this.filterAssets(); });
  }

  filterEmployees(): void {
    const q = this.emplSearch.toLowerCase().trim();
    this.filteredEmployees = this.employees.filter(e =>
      !q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)
    );
    this.emplPageIndex = 0;
    this.updateEmplPage();
  }

  onEmplPage(event: PageEvent): void {
    this.emplPageSize = event.pageSize;
    this.emplPageIndex = event.pageIndex;
    this.updateEmplPage();
  }

  private updateEmplPage(): void {
    const start = this.emplPageIndex * this.emplPageSize;
    this.pagedEmployees = this.filteredEmployees.slice(start, start + this.emplPageSize);
  }

  filterAssets(): void {
    const q = this.assetSearch.toLowerCase().trim();
    this.filteredAssets = this.assets.filter(a =>
      !q || a.name.toLowerCase().includes(q) || a.serialNumber.toLowerCase().includes(q)
    );
    this.assetPageIndex = 0;
    this.updateAssetPage();
  }

  onAssetPage(event: PageEvent): void {
    this.assetPageSize = event.pageSize;
    this.assetPageIndex = event.pageIndex;
    this.updateAssetPage();
  }

  private updateAssetPage(): void {
    const start = this.assetPageIndex * this.assetPageSize;
    this.pagedAssets = this.filteredAssets.slice(start, start + this.assetPageSize);
  }

  viewEmployee(e: Employee): void { this.router.navigate(['/admin/employees/details', e.id]); }
  viewDept(d: Department): void { this.router.navigate(['/admin/departments/details', d.id]); }
  editDept(d: Department): void { this.router.navigate(['/admin/departments/form', d.id]); }
  addDept(): void { this.router.navigate(['/admin/departments/form']); }
  viewAsset(a: Asset): void { this.router.navigate(['/admin/assets/details', a.id]); }
  editAsset(a: Asset): void { this.router.navigate(['/admin/assets/form', a.id]); }
  addAsset(): void { this.router.navigate(['/admin/assets/form']); }

  deleteDept(d: Department): void {
    this.departmentService.delete(d.id).subscribe(() => {
      this.departments = this.departments.filter(x => x.id !== d.id);
    });
  }

  deleteAsset(a: Asset): void {
    this.assetService.delete(a.id).subscribe(() => {
      this.assets = this.assets.filter(x => x.id !== a.id);
      this.filterAssets();
    });
  }
}
