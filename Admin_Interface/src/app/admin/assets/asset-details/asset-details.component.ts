import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AssetService } from '../../../services/asset/asset.service';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { AuthService } from '../../../services/auth/auth.service';
import { Asset, Complaint, Employee, MeResponse } from '../../../models/models';

@Component({
  selector: 'app-asset-details',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './asset-details.component.html',
  styleUrls: ['./asset-details.component.css']
})
export class AssetDetailsComponent implements OnInit {

  asset: Asset | null = null;
  complaints: Complaint[] = [];
  employees: Employee[] = [];
  me: MeResponse | null = null;

  showTransferModal = false;
  transferTargetId: number | null = null;
  transferSuccess: string | null = null;
  transferError: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private assetService: AssetService,
    private complaintService: ComplaintService,
    private employeeService: EmployeeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.authService.getCurrentUser().subscribe(me => this.me = me);
    this.employeeService.getAll().subscribe(e => this.employees = e.filter(x => x.accountStatus === 'APPROVED'));
    this.loadAsset(id);
  }

  loadAsset(id: number): void {
    this.assetService.getById(id).subscribe(a => this.asset = a);
    this.complaintService.getByAsset(id).subscribe(c => this.complaints = c);
  }

  openTransferModal(): void {
    this.transferTargetId = null;
    this.transferSuccess = null;
    this.transferError = null;
    this.showTransferModal = true;
  }

  confirmTransfer(): void {
    if (!this.asset || !this.transferTargetId || !this.me) return;
    this.transferError = null;

    this.complaintService.transferComplaints(this.asset.id, this.transferTargetId, this.me.id).subscribe({
      next: (transferred: Complaint[]) => {
        this.complaints = transferred;
        this.transferSuccess = transferred.length + ' complaint(s) transferred successfully.';
        this.showTransferModal = false;
        this.loadAsset(this.asset!.id);
      },
      error: (err: any) => {
        this.transferError = err.error?.error || 'Transfer failed.';
      }
    });
  }

  getOtherEmployees(): Employee[] {
    if (!this.asset) return this.employees;
    return this.employees.filter(e => e.id !== this.asset!.employee?.id);
  }

  edit(): void { if (this.asset) this.router.navigate(['/admin/assets/form', this.asset.id]); }
  back(): void { this.router.navigate(['/admin/dashboard/employees']); }
  viewComplaint(c: Complaint): void { this.router.navigate(['/admin/complaints/details', c.id]); }
  viewEmployee(id: number | undefined): void { if (id) this.router.navigate(['/admin/employees/details', id]); }
}
