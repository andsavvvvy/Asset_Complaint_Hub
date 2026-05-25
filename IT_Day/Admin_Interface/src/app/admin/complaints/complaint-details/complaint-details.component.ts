import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { CommentService } from '../../../services/comment/comment.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { AuthService } from '../../../services/auth/auth.service';
import { Complaint, ComplaintComment, ComplaintWorkflow, Employee, MeResponse } from '../../../models/models';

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
  employees: Employee[] = [];

  newComment = '';
  newStatus = '';
  statusOptions = ['NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];

  showDeleteModal = false;
  showTransferModal = false;
  transferTargetId: number | null = null;
  transferSuccess: string | null = null;
  transferError: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private complaintService: ComplaintService,
    private commentService: CommentService,
    private employeeService: EmployeeService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.authService.getCurrentUser().subscribe(me => this.me = me);
    this.employeeService.getAll().subscribe(e => this.employees = e.filter(x => x.accountStatus === 'APPROVED'));
    this.loadComplaint(id);
  }

  loadComplaint(id: number): void {
    this.complaintService.getById(id).subscribe(c => {
      this.complaint = c;
      this.newStatus = c.status;
    });
    this.commentService.getByComplaint(id).subscribe(c => this.comments = c);
    this.complaintService.getWorkflow(id).subscribe(w => this.workflow = w);
  }

  saveStatus(): void {
    if (!this.complaint || !this.me) return;
    this.complaintService.changeStatus(this.complaint.id, this.me.id, this.newStatus).subscribe(c => {
      this.complaint = c;
      this.complaintService.getWorkflow(c.id).subscribe(w => this.workflow = w);
    });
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

  deleteComplaint(): void {
    if (!this.complaint) return;
    this.complaintService.delete(this.complaint.id).subscribe(() => {
      this.router.navigate(['/admin/dashboard/complaints']);
    });
  }

  openTransferModal(): void {
    this.transferTargetId = null;
    this.transferSuccess = null;
    this.transferError = null;
    this.showTransferModal = true;
  }

  confirmTransfer(): void {
    if (!this.complaint || !this.transferTargetId || !this.me) return;
    this.transferError = null;

    this.complaintService.transferSingleComplaint(this.complaint.id, this.transferTargetId, this.me.id).subscribe({
      next: (updated: Complaint) => {
        this.complaint = updated;
        this.transferSuccess = 'Complaint transferred successfully to ' + (updated.employee?.name || 'new employee') + '.';
        this.showTransferModal = false;
        this.loadComplaint(this.complaint!.id);
      },
      error: (err: any) => {
        this.transferError = err.error?.error || 'Transfer failed.';
      }
    });
  }

  getTransferEmployees(): Employee[] {
    if (!this.complaint) return this.employees;
    return this.employees.filter(e => e.id !== this.complaint!.employee?.id);
  }

  formatId(id: number): string {
    return '#C-' + String(id).padStart(3, '0');
  }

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
}
