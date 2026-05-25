import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AuthService } from '../../../services/auth/auth.service';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { AssetService } from '../../../services/asset/asset.service';
import { Complaint, Asset, MeResponse } from '../../../models/models';

@Component({
  selector: 'app-complaints-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, HeaderComponent, SidebarComponent],
  templateUrl: './complaints-dashboard.component.html',
  styleUrls: ['./complaints-dashboard.component.css']
})
export class ComplaintsDashboardComponent implements OnInit {

  me: MeResponse | null = null;
  complaints: Complaint[] = [];
  filtered: Complaint[] = [];
  paged: Complaint[] = [];
  assets: Asset[] = [];

  filterStatus = '';
  filterAsset = '';
  searchText = '';

  columns = ['id', 'title', 'asset', 'status', 'date', 'actions'];

  pageSize = 10;
  pageIndex = 0;
  isLoading = true;

  constructor(
    private authService: AuthService,
    private complaintService: ComplaintService,
    private assetService: AssetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: me => {
        this.me = me;
        this.complaintService.getByEmployee(me.id).subscribe(c => {
          this.complaints = c.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          this.applyFilter();
          this.isLoading = false;
        });
        this.assetService.getByEmployee(me.id).subscribe(a => this.assets = a);
      },
      error: () => this.router.navigate(['/login'])
    });
  }

  applyFilter(): void {
    const q = this.searchText.toLowerCase().trim();
    this.filtered = this.complaints.filter(c => {
      if (this.filterStatus && c.status !== this.filterStatus) return false;
      if (this.filterAsset && c.asset?.name !== this.filterAsset) return false;
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
    this.pageIndex = 0;
    this.updatePage();
  }

  resetFilter(): void {
    this.filterStatus = '';
    this.filterAsset = '';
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

  viewComplaint(c: Complaint): void { this.router.navigate(['/complaints/details', c.id]); }
  newComplaint(): void { this.router.navigate(['/complaints/new']); }

  formatId(id: number): string { return '#C-' + String(id).padStart(3, '0'); }
}
