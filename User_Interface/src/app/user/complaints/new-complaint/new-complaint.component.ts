import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AuthService } from '../../../services/auth/auth.service';
import { AssetService } from '../../../services/asset/asset.service';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { Asset, MeResponse } from '../../../models/models';

@Component({
  selector: 'app-new-complaint',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './new-complaint.component.html',
  styleUrls: ['./new-complaint.component.css']
})
export class NewComplaintComponent implements OnInit {

  me: MeResponse | null = null;
  assets: Asset[] = [];
  selectedAssetId: number | null = null;
  title = '';
  description = '';
  loading = false;
  errorMessage: string | null = null;
  showSuccessModal = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private assetService: AssetService,
    private complaintService: ComplaintService
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: me => {
        this.me = me;
        this.assetService.getByEmployee(me.id).subscribe(a => {
          this.assets = a;
          const preselect = this.route.snapshot.paramMap.get('assetId');
          if (preselect) this.selectedAssetId = Number(preselect);
        });
      },
      error: () => this.router.navigate(['/login'])
    });
  }

  submit(form: NgForm): void {
    this.errorMessage = null;
    if (form.invalid || !this.selectedAssetId) {
      Object.values(form.controls).forEach(c => c.markAsTouched());
      return;
    }
    this.loading = true;

    this.complaintService.create({
      emplId: this.me!.id,
      assetId: this.selectedAssetId,
      title: this.title,
      description: this.description
    }).subscribe({
      next: () => { this.loading = false; this.showSuccessModal = true; },
      error: err => { this.loading = false; this.errorMessage = err.error?.error || 'Failed to create complaint.'; }
    });
  }

  goToComplaints(): void { this.showSuccessModal = false; this.router.navigate(['/complaints']); }
  cancel(): void { this.router.navigate(['/complaints']); }
}
