import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AuthService } from '../../../services/auth/auth.service';
import { AssetService } from '../../../services/asset/asset.service';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { Asset, Complaint, MeResponse } from '../../../models/models';

@Component({
  selector: 'app-assets-dashboard',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent],
  templateUrl: './assets-dashboard.component.html',
  styleUrls: ['./assets-dashboard.component.css']
})
export class AssetsDashboardComponent implements OnInit {

  me: MeResponse | null = null;
  assets: Asset[] = [];
  complaints: Complaint[] = [];
  isLoading = true;

  constructor(
    private authService: AuthService,
    private assetService: AssetService,
    private complaintService: ComplaintService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: me => {
        this.me = me;
        this.assetService.getByEmployee(me.id).subscribe(a => this.assets = a);
        this.complaintService.getByEmployee(me.id).subscribe(c => { this.complaints = c; this.isLoading = false; });
      },
      error: () => this.router.navigate(['/login'])
    });
  }

  getActiveComplaints(assetId: number): Complaint[] {
    return this.complaints.filter(c => c.asset?.id === assetId && !['CLOSED', 'REJECTED', 'RESOLVED'].includes(c.status));
  }

  getActiveCount(assetId: number): number {
    return this.getActiveComplaints(assetId).length;
  }

  getActiveLabel(assetId: number): string {
    const count = this.getActiveCount(assetId);
    if (count === 0) return '';
    const statuses = this.getActiveComplaints(assetId).map(c => c.status);
    const unique = [...new Set(statuses)];
    return count + ' active (' + unique.join(', ') + ')';
  }

  reportProblem(asset: Asset): void {
    this.router.navigate(['/complaints/new', asset.id]);
  }

  getAssetIcon(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('laptop')) return '💻';
    if (lower.includes('phone') || lower.includes('iphone') || lower.includes('samsung')) return '📱';
    if (lower.includes('casti') || lower.includes('headphone')) return '🎧';
    if (lower.includes('monitor')) return '🖥️';
    if (lower.includes('tastatura') || lower.includes('keyboard')) return '⌨️';
    if (lower.includes('mouse')) return '🖱️';
    if (lower.includes('webcam') || lower.includes('camera')) return '📷';
    if (lower.includes('docking')) return '🔌';
    return '📦';
  }
}
