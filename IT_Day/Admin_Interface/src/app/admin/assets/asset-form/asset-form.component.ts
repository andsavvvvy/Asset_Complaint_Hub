import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AssetService } from '../../../services/asset/asset.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { Employee } from '../../../models/models';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './asset-form.component.html',
  styleUrls: ['./asset-form.component.css']
})
export class AssetFormComponent implements OnInit {

  isEdit = false;
  assetId: number | null = null;
  name = '';
  serialNumber = '';
  emplId: number | null = null;
  employees: Employee[] = [];
  errorMessage: string | null = null;

  constructor(private route: ActivatedRoute, private router: Router, private assetService: AssetService, private employeeService: EmployeeService) {}

  ngOnInit(): void {
    this.employeeService.getAll().subscribe(e => this.employees = e.filter(x => x.accountStatus === 'APPROVED'));
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.assetId = Number(id);
      this.assetService.getById(this.assetId).subscribe(a => {
        this.name = a.name;
        this.serialNumber = a.serialNumber;
        this.emplId = a.employee?.id || null;
      });
    }
  }

  submit(): void {
    this.errorMessage = null;
    if (!this.emplId) { this.errorMessage = 'Employee is required'; return; }
    const data = { name: this.name, serialNumber: this.serialNumber, emplId: this.emplId };
    const obs = this.isEdit ? this.assetService.update(this.assetId!, data) : this.assetService.create(data);
    obs.subscribe({
      next: () => this.router.navigate(['/admin/dashboard/employees']),
      error: err => this.errorMessage = err.error?.error || 'Operation failed'
    });
  }

  cancel(): void { this.router.navigate(['/admin/dashboard/employees']); }
}
