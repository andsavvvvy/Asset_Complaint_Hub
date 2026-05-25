import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { CommentService } from '../../../services/comment/comment.service';
import { AuthService } from '../../../services/auth/auth.service';
import { Complaint, ComplaintComment, ComplaintWorkflow, MeResponse } from '../../../models/models';

@Component({
  selector: 'app-complaint-details',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './complaint-details.component.html',
  styleUrls: ['./complaint-details.component.css']
})
export class ComplaintDetailsComponent implements OnInit {

  complaint: Complaint | null = null;
  comments: ComplaintComment[] = [];
  workflow: ComplaintWorkflow[] = [];
  me: MeResponse | null = null;
  newComment = '';
  statusOptions = ['NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private complaintService: ComplaintService,
    private commentService: CommentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.authService.getCurrentUser().subscribe(me => this.me = me);
    this.loadComplaint(id);
  }

  loadComplaint(id: number): void {
    this.complaintService.getById(id).subscribe(c => this.complaint = c);
    this.commentService.getByComplaint(id).subscribe(c => this.comments = c);
    this.complaintService.getWorkflow(id).subscribe(w => this.workflow = w);
  }

  addComment(): void {
    if (!this.complaint || !this.me || !this.newComment.trim()) return;
    this.commentService.create({
      complaintId: this.complaint.id,
      emplId: this.me.id,
      message: this.newComment.trim()
    }).subscribe(() => {
      this.newComment = '';
      this.commentService.getByComplaint(this.complaint!.id).subscribe(c => this.comments = c);
    });
  }

  formatId(id: number): string { return '#C-' + String(id).padStart(3, '0'); }

  getInitials(name: string | undefined | null): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  isWorkflowActive(status: string): boolean {
    return this.workflow.some(w => w.currentStatus === status);
  }

  getWorkflowEntry(status: string): ComplaintWorkflow | undefined {
    return this.workflow.find(w => w.currentStatus === status);
  }

  back(): void { this.router.navigate(['/complaints']); }
}
