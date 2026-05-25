import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { EmployeeService } from '../../../services/employee/employee.service';
import { AssetService } from '../../../services/asset/asset.service';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { DepartmentService } from '../../../services/department/department.service';
import { Employee, Asset, Complaint, Department } from '../../../models/models';

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './employee-details.component.html',
  styleUrls: ['./employee-details.component.css']
})
export class EmployeeDetailsComponent implements OnInit {

  employee: Employee | null = null;
  assets: Asset[] = [];
  complaints: Complaint[] = [];
  departments: Department[] = [];

  selectedRole = '';
  selectedDeptId: number | null = null;

  showDeleteModal = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private employeeService: EmployeeService,
    private assetService: AssetService,
    private complaintService: ComplaintService,
    private departmentService: DepartmentService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.departmentService.getAll().subscribe(d => this.departments = d);
    this.loadEmployee(id);
  }

  loadEmployee(id: number): void {
    this.employeeService.getById(id).subscribe(e => {
      this.employee = e;
      this.selectedRole = e.role;
      this.selectedDeptId = e.department?.id || null;
    });
    this.assetService.getByEmployee(id).subscribe(a => this.assets = a);
    this.complaintService.getByEmployee(id).subscribe(c => this.complaints = c);
  }

  approve(): void {
    if (!this.employee) return;
    this.employeeService.approve(this.employee.id).subscribe(e => this.employee = e);
  }

  reject(): void {
    if (!this.employee) return;
    this.employeeService.reject(this.employee.id).subscribe(e => this.employee = e);
  }

  changeRole(): void {
    if (!this.employee || !this.selectedRole) return;
    this.employeeService.changeRole(this.employee.id, this.selectedRole).subscribe(e => this.employee = e);
  }

  changeDepartment(): void {
    if (!this.employee || !this.selectedDeptId) return;
    this.employeeService.changeDepartment(this.employee.id, this.selectedDeptId).subscribe(e => this.employee = e);
  }

  deleteEmployee(): void {
    if (!this.employee) return;
    this.employeeService.delete(this.employee.id).subscribe(() => {
      this.router.navigate(['/admin/dashboard/employees']);
    });
  }

  downloadIdScan(): void {
    if (!this.employee) return;
    this.employeeService.downloadIdScan(this.employee.id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'id-scan-' + this.employee!.id + '.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  viewComplaint(c: Complaint): void {
    this.router.navigate(['/admin/complaints/details', c.id]);
  }

  viewAsset(a: Asset): void {
    this.router.navigate(['/admin/assets/details', a.id]);
  }

  back(): void {
    this.router.navigate(['/admin/dashboard/employees']);
  }
}
