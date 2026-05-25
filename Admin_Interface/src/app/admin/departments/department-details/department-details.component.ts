import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { DepartmentService } from '../../../services/department/department.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { Department, Employee } from '../../../models/models';

@Component({
  selector: 'app-department-details',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent],
  templateUrl: './department-details.component.html',
  styleUrls: ['./department-details.component.css']
})
export class DepartmentDetailsComponent implements OnInit {
  dept: Department | null = null;
  members: Employee[] = [];

  constructor(private route: ActivatedRoute, private router: Router, private deptService: DepartmentService, private empService: EmployeeService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.deptService.getById(id).subscribe(d => this.dept = d);
    this.empService.getByDepartment(id).subscribe(e => this.members = e);
  }

  edit(): void { if (this.dept) this.router.navigate(['/admin/departments/form', this.dept.id]); }
  back(): void { this.router.navigate(['/admin/dashboard/employees']); }
}
