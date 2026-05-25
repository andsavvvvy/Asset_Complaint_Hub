import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { DepartmentService } from '../../../services/department/department.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { Employee } from '../../../models/models';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './department-form.component.html',
  styleUrls: ['./department-form.component.css']
})
export class DepartmentFormComponent implements OnInit {

  isEdit = false;
  deptId: number | null = null;
  name = '';
  responsibleEmplId: number | null = null;
  employees: Employee[] = [];
  errorMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private departmentService: DepartmentService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.employeeService.getAll().subscribe(e => this.employees = e.filter(x => x.accountStatus === 'APPROVED'));
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.deptId = Number(id);
      this.departmentService.getById(this.deptId).subscribe(d => {
        this.name = d.name;
        this.responsibleEmplId = d.responsible?.id || null;
      });
    }
  }

  submit(): void {
    this.errorMessage = null;
    const data: any = { name: this.name };
    if (this.responsibleEmplId) data.responsibleEmplId = this.responsibleEmplId;

    const obs = this.isEdit
      ? this.departmentService.update(this.deptId!, data)
      : this.departmentService.create(data);

    obs.subscribe({
      next: () => this.router.navigate(['/admin/dashboard/employees']),
      error: err => this.errorMessage = err.error?.error || 'Operation failed'
    });
  }

  cancel(): void { this.router.navigate(['/admin/dashboard/employees']); }
}
