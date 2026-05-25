import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { DepartmentService } from '../../../services/department/department.service';
import { Complaint, Department } from '../../../models/models';

@Component({
  selector: 'app-complaints-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, HeaderComponent, SidebarComponent],
  templateUrl: './complaints-dashboard.component.html',
  styleUrls: ['./complaints-dashboard.component.css']
})
export class ComplaintsDashboardComponent implements OnInit {

  complaints: Complaint[] = [];
  filtered: Complaint[] = [];
  paged: Complaint[] = [];
  departments: Department[] = [];

  filterStatus = '';
  filterDept = '';
  searchText = '';

  columns = ['id', 'title', 'employee', 'department', 'asset', 'status', 'date', 'actions'];

  pageSize = 10;
  pageIndex = 0;

  constructor(
    private complaintService: ComplaintService,
    private departmentService: DepartmentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.complaintService.getAll().subscribe(c => {
      this.complaints = c.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      this.applyFilter();
    });
    this.departmentService.getAll().subscribe(d => this.departments = d);
  }

  applyFilter(): void {
    const q = this.searchText.toLowerCase().trim();
    this.filtered = this.complaints.filter(c => {
      if (this.filterStatus && c.status !== this.filterStatus) return false;
      if (this.filterDept && c.employee?.department?.name !== this.filterDept) return false;
      if (q) {
        const match = c.title.toLowerCase().includes(q)
          || c.employee?.name?.toLowerCase().includes(q)
          || c.asset?.name?.toLowerCase().includes(q)
          || ('#C-' + String(c.id).padStart(3, '0')).toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
    this.pageIndex = 0;
    this.updatePage();
  }

  resetFilter(): void {
    this.filterStatus = '';
    this.filterDept = '';
    this.searchText = '';
    this.applyFilter();
  }

  onPage(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    this.updatePage();
  }

  private updatePage(): void {
    const start = this.pageIndex * this.pageSize;
    this.paged = this.filtered.slice(start, start + this.pageSize);
  }

  viewComplaint(c: Complaint): void {
    this.router.navigate(['/admin/complaints/details', c.id]);
  }

  formatId(id: number): string {
    return '#C-' + String(id).padStart(3, '0');
  }
}
