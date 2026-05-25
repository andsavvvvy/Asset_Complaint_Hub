import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../shared/header/header.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { ComplaintService } from '../../../services/complaint/complaint.service';
import { DepartmentService } from '../../../services/department/department.service';
import { EmployeeService } from '../../../services/employee/employee.service';
import { ComplaintStats, Department, Complaint, Employee } from '../../../models/models';

declare var Plotly: any;

@Component({
  selector: 'app-stats-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent, SidebarComponent],
  templateUrl: './stats-dashboard.component.html',
  styleUrls: ['./stats-dashboard.component.css']
})
export class StatsDashboardComponent implements OnInit {

  isBrowser: boolean;
  globalStats: ComplaintStats | null = null;
  departments: Department[] = [];
  allComplaints: Complaint[] = [];
  allEmployees: Employee[] = [];
  selectedDeptId: number | null = null;
  deptStats: ComplaintStats | null = null;
  exportingPdf = false;
  today = new Date();

  statusColors: Record<string, string> = {
    'NEW': '#1565c0', 'IN_REVIEW': '#e65100', 'IN_PROGRESS': '#c62828',
    'RESOLVED': '#2e7d32', 'CLOSED': '#6a1b9a', 'REJECTED': '#b71c1c'
  };

  constructor(
    private complaintService: ComplaintService,
    private departmentService: DepartmentService,
    private employeeService: EmployeeService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { this.isBrowser = isPlatformBrowser(this.platformId); }

  ngOnInit(): void {
    this.complaintService.getGlobalStats().subscribe(s => { this.globalStats = s; if (this.isBrowser) this.renderGlobalCharts(); });
    this.departmentService.getAll().subscribe(d => this.departments = d);
    this.employeeService.getAll().subscribe(e => this.allEmployees = e.filter(x => x.accountStatus === 'APPROVED'));
    this.complaintService.getAll().subscribe(c => { this.allComplaints = c; if (this.isBrowser) { this.renderTimelineChart(); this.renderDeptBarChart(); } });
  }

  statKeys(): string[] { return ['NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']; }

  onDeptChange(): void {
    if (this.selectedDeptId) {
      this.complaintService.getDepartmentStats(this.selectedDeptId).subscribe(s => { this.deptStats = s; if (this.isBrowser) this.renderDeptPieChart(); });
    } else { this.deptStats = null; }
  }

  private renderGlobalCharts(): void {
    if (!this.globalStats) return;
    setTimeout(() => {
      const labels = this.statKeys(); const values = labels.map(k => (this.globalStats as any)[k] || 0); const colors = labels.map(k => this.statusColors[k]);
      const pieEl = document.getElementById('globalPieChart');
      if (pieEl) Plotly.newPlot(pieEl, [{ type: 'pie', labels, values, marker: { colors }, textinfo: 'label+value+percent', textposition: 'outside', hole: 0.35, pull: [0.03,0.03,0.03,0.03,0.03,0.03] }], { title: { text: 'Complaints by Status', font: { size: 16 } }, showlegend: true, legend: { orientation: 'h', y: -0.15 }, margin: { t: 60, b: 60, l: 30, r: 30 }, height: 400, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)' }, { responsive: true, displayModeBar: false });
      const barEl = document.getElementById('globalBarChart');
      if (barEl) Plotly.newPlot(barEl, [{ type: 'bar', x: labels, y: values, marker: { color: colors, line: { width: 1, color: '#333' } }, text: values.map(String), textposition: 'outside' }], { title: { text: 'Complaint Count by Status', font: { size: 16 } }, xaxis: { title: 'Status' }, yaxis: { title: 'Count', dtick: 1 }, margin: { t: 60, b: 80, l: 50, r: 30 }, height: 400, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)' }, { responsive: true, displayModeBar: false });
    }, 100);
  }

  private renderTimelineChart(): void {
    if (!this.allComplaints.length) return;
    setTimeout(() => {
      const el = document.getElementById('timelineChart'); if (!el) return;
      const dateMap: Record<string, number> = {};
      this.allComplaints.forEach(c => { const d = c.createdAt ? c.createdAt.substring(0, 10) : 'unknown'; dateMap[d] = (dateMap[d] || 0) + 1; });
      const sd = Object.keys(dateMap).sort(); const counts = sd.map(d => dateMap[d]);
      let cum: number[] = []; let s = 0; counts.forEach(v => { s += v; cum.push(s); });
      Plotly.newPlot(el, [{ type: 'bar', x: sd, y: counts, name: 'New per Day', marker: { color: '#1565c0' } }, { type: 'scatter', mode: 'lines+markers', x: sd, y: cum, name: 'Cumulative', yaxis: 'y2', line: { color: '#e65100', width: 2 }, marker: { size: 6 } }], { title: { text: 'Complaints Over Time', font: { size: 16 } }, xaxis: { title: 'Date', type: 'category' }, yaxis: { title: 'New Complaints', dtick: 1 }, yaxis2: { title: 'Cumulative', overlaying: 'y', side: 'right' }, legend: { orientation: 'h', y: -0.25 }, margin: { t: 60, b: 100, l: 50, r: 60 }, height: 400, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)' }, { responsive: true, displayModeBar: false });
    }, 200);
  }

  private renderDeptBarChart(): void {
    if (!this.allComplaints.length) return;
    setTimeout(() => {
      const el = document.getElementById('deptBarChart'); if (!el) return;
      const dm: Record<string, Record<string, number>> = {};
      this.allComplaints.forEach(c => { const d = c.employee?.department?.name || 'Unknown'; if (!dm[d]) dm[d] = {}; dm[d][c.status] = (dm[d][c.status] || 0) + 1; });
      const dn = Object.keys(dm).sort();
      Plotly.newPlot(el, this.statKeys().map(st => ({ type: 'bar' as const, name: st, x: dn, y: dn.map(d => dm[d][st] || 0), marker: { color: this.statusColors[st] } })), { title: { text: 'Complaints by Department & Status', font: { size: 16 } }, barmode: 'stack', xaxis: { title: 'Department' }, yaxis: { title: 'Count', dtick: 1 }, legend: { orientation: 'h', y: -0.25 }, margin: { t: 60, b: 100, l: 50, r: 30 }, height: 420, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)' }, { responsive: true, displayModeBar: false });
    }, 300);
  }

  private renderDeptPieChart(): void {
    if (!this.deptStats) return;
    setTimeout(() => {
      const el = document.getElementById('deptPieChart'); if (!el) return;
      const labels = this.statKeys(); const values = labels.map(k => (this.deptStats as any)[k] || 0); const colors = labels.map(k => this.statusColors[k]);
      Plotly.newPlot(el, [{ type: 'pie', labels, values, marker: { colors }, textinfo: 'label+value+percent', textposition: 'outside', hole: 0.35 }], { title: { text: 'Department Breakdown', font: { size: 16 } }, showlegend: true, legend: { orientation: 'h', y: -0.15 }, margin: { t: 60, b: 60, l: 30, r: 30 }, height: 350, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)' }, { responsive: true, displayModeBar: false });
    }, 100);
  }

  private async captureChart(id: string): Promise<string | null> {
    const el = document.getElementById(id); if (!el) return null;
    try { return await Plotly.toImage(el, { format: 'png', width: 900, height: 450 }); } catch { return null; }
  }

  async exportPdf(): Promise<void> {
    this.exportingPdf = true;
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const W = pdf.internal.pageSize.getWidth();
    const H = pdf.internal.pageSize.getHeight();
    const M = 15;
    const CW = W - M * 2;
    let y = 0;
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const checkPage = (needed: number) => { if (y + needed > H - 14) { pdf.addPage(); y = M; addFooter(); } };
    let pageNum = 0;
    const addFooter = () => { pageNum++; pdf.setFontSize(7); pdf.setTextColor(150); pdf.text('Asset Complaint Hub — Complaint Status Report', M, H - 6); pdf.text('Page ' + pageNum, W - M, H - 6, { align: 'right' }); pdf.text('Generated: ' + dateStr + ' at ' + timeStr, W / 2, H - 6, { align: 'center' }); pdf.setTextColor(0); };
    const writeWrap = (text: string, x: number, maxW: number, fs: number, lead: number) => { pdf.setFontSize(fs); pdf.setFont('helvetica', 'normal'); const lines = pdf.splitTextToSize(text, maxW); lines.forEach((l: string) => { checkPage(lead + 2); pdf.text(l, x, y); y += lead; }); };
    const writeAnalysis = (text: string) => { pdf.setFontSize(9); pdf.setFont('helvetica', 'italic'); pdf.setTextColor(60); const lines = pdf.splitTextToSize(text, CW - 4); lines.forEach((l: string) => { checkPage(6); pdf.text(l, M + 2, y); y += 4.5; }); pdf.setTextColor(0); pdf.setFont('helvetica', 'normal'); y += 4; };

    pdf.setFillColor(30, 30, 47); pdf.rect(0, 0, W, 38, 'F');
    pdf.setTextColor(255); pdf.setFontSize(22); pdf.setFont('helvetica', 'bold');
    pdf.text('Asset Complaint Hub', W / 2, 16, { align: 'center' });
    pdf.setFontSize(12); pdf.setFont('helvetica', 'normal');
    pdf.text('Complaint Status Report', W / 2, 25, { align: 'center' });
    pdf.setFontSize(9); pdf.text('Generated: ' + dateStr + ' at ' + timeStr, W / 2, 33, { align: 'center' });
    pdf.setTextColor(0); y = 48; addFooter();

    const total = this.globalStats?.['TOTAL'] || 0;
    const newC = this.globalStats?.['NEW'] || 0;
    const inReview = this.globalStats?.['IN_REVIEW'] || 0;
    const inProg = this.globalStats?.['IN_PROGRESS'] || 0;
    const resC = this.globalStats?.['RESOLVED'] || 0;
    const closC = this.globalStats?.['CLOSED'] || 0;
    const rejC = this.globalStats?.['REJECTED'] || 0;
    const active = newC + inReview + inProg;
    const resolved = resC + closC;
    const resRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const sKeys = this.statKeys();

    pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('1. Executive Summary', M, y); y += 8;
    pdf.setFontSize(10); pdf.setFont('helvetica', 'normal');
    ['Total complaints registered: ' + total, 'Active complaints (NEW + IN_REVIEW + IN_PROGRESS): ' + active, 'Resolved complaints (RESOLVED + CLOSED): ' + resolved, 'Rejected complaints: ' + rejC, 'Resolution rate: ' + resRate + '%', 'Total departments: ' + this.departments.length, 'Total active employees: ' + this.allEmployees.length].forEach(l => { pdf.text(l, M + 2, y); y += 5.5; });
    y += 3;

    let sa = '';
    if (resRate >= 70) sa = 'The system shows a strong resolution rate of ' + resRate + '%. The majority of reported issues are being addressed and closed in a timely manner. ';
    else if (resRate >= 40) sa = 'The resolution rate stands at ' + resRate + '%, indicating moderate progress. There is room for improvement in the speed of complaint resolution. ';
    else sa = 'The resolution rate is currently at ' + resRate + '%, which is below the expected threshold. Immediate attention is recommended to address the backlog of unresolved complaints. ';
    if (active > resolved) sa += 'There are currently more active complaints (' + active + ') than resolved ones (' + resolved + '), suggesting the support pipeline may be under pressure. ';
    else sa += 'The number of resolved complaints (' + resolved + ') exceeds active ones (' + active + '), indicating the team is keeping up with incoming issues. ';
    if (rejC > 0) { const rr = Math.round((rejC / total) * 100); sa += rejC + ' complaint(s) (' + rr + '%) were rejected, which may warrant a review of submission quality or asset assignment accuracy.'; }
    writeAnalysis(sa);

    checkPage(25); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('2. Global Status Breakdown', M, y); y += 8;
    const colW = CW / 7;
    pdf.setFillColor(30, 30, 47); pdf.rect(M, y - 4, CW, 7, 'F'); pdf.setTextColor(255); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold');
    sKeys.forEach((k, i) => pdf.text(k, M + i * colW + colW / 2, y, { align: 'center' }));
    pdf.text('TOTAL', M + 6 * colW + colW / 2, y, { align: 'center' }); y += 8;
    pdf.setTextColor(0); pdf.setFontSize(12); pdf.setFont('helvetica', 'bold');
    sKeys.forEach((k, i) => pdf.text(String(this.globalStats?.[k] || 0), M + i * colW + colW / 2, y, { align: 'center' }));
    pdf.text(String(total), M + 6 * colW + colW / 2, y, { align: 'center' }); y += 4;
    pdf.setDrawColor(200); pdf.line(M, y, W - M, y); y += 4;

    const sv = sKeys.map(k => ({ key: k, val: this.globalStats?.[k] || 0 }));
    const maxS = sv.reduce((a, b) => a.val >= b.val ? a : b);
    let bn = 'The most common status is "' + maxS.key + '" with ' + maxS.val + ' complaint(s), representing ' + (total > 0 ? Math.round((maxS.val / total) * 100) : 0) + '% of all submissions. ';
    if (newC > 0) bn += newC + ' complaint(s) are still in NEW status awaiting initial triage. ';
    if (inProg > 0) bn += inProg + ' complaint(s) are currently being worked on (IN_PROGRESS).';
    writeAnalysis(bn);

    const pieImg = await this.captureChart('globalPieChart');
    if (pieImg) { checkPage(95); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('3. Status Distribution — Pie Chart', M, y); y += 4; pdf.addImage(pieImg, 'PNG', M + 10, y, CW - 20, 80); y += 85; }

    const barImg = await this.captureChart('globalBarChart');
    if (barImg) { checkPage(95); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('4. Status Distribution — Bar Chart', M, y); y += 4; pdf.addImage(barImg, 'PNG', M + 10, y, CW - 20, 80); y += 85; }

    const timeImg = await this.captureChart('timelineChart');
    if (timeImg) {
      checkPage(105); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('5. Complaints Over Time', M, y); y += 4;
      pdf.addImage(timeImg, 'PNG', M + 10, y, CW - 20, 80); y += 85;
      const dm2: Record<string, number> = {}; this.allComplaints.forEach(c => { const d = c.createdAt?.substring(0, 10) || ''; if (d) dm2[d] = (dm2[d] || 0) + 1; });
      const sd2 = Object.keys(dm2).sort(); let pk = sd2[0] || '-'; let pc = 0; sd2.forEach(d => { if (dm2[d] > pc) { pc = dm2[d]; pk = d; } });
      let tn = 'Complaints span ' + sd2.length + ' distinct day(s) from ' + (sd2[0] || 'N/A') + ' to ' + (sd2[sd2.length - 1] || 'N/A') + '. ';
      tn += 'The peak day was ' + pk + ' with ' + pc + ' complaint(s) filed. ';
      if (sd2.length > 1) tn += 'The average rate is ' + (total / sd2.length).toFixed(1) + ' complaints per active day.';
      writeAnalysis(tn);
    }

    const deptImg = await this.captureChart('deptBarChart');
    if (deptImg) { checkPage(95); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('6. Department Comparison Chart', M, y); y += 4; pdf.addImage(deptImg, 'PNG', M + 10, y, CW - 20, 80); y += 85; }

    const deptMap: Record<string, Record<string, number>> = {};
    this.allComplaints.forEach(c => { const d = c.employee?.department?.name || 'Unknown'; if (!deptMap[d]) deptMap[d] = {}; deptMap[d][c.status] = (deptMap[d][c.status] || 0) + 1; });
    const deptNames = Object.keys(deptMap).sort();
    const deptTotals: Record<string, number> = {};

    checkPage(30 + deptNames.length * 7); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('7. Department Breakdown Table', M, y); y += 8;
    const dCols = ['Department', ...sKeys, 'Total']; const dColW = CW / dCols.length;
    pdf.setFillColor(30, 30, 47); pdf.rect(M, y - 4, CW, 7, 'F'); pdf.setTextColor(255); pdf.setFontSize(7); pdf.setFont('helvetica', 'bold');
    dCols.forEach((c, i) => pdf.text(c, M + i * dColW + dColW / 2, y, { align: 'center' })); y += 5;
    pdf.setTextColor(0); pdf.setFontSize(8); pdf.setFont('helvetica', 'normal');
    deptNames.forEach((dept, ri) => {
      checkPage(7); if (ri % 2 === 0) { pdf.setFillColor(245, 245, 248); pdf.rect(M, y - 3.5, CW, 6, 'F'); }
      pdf.text(dept, M + dColW / 2, y, { align: 'center' }); let rt = 0;
      sKeys.forEach((s, si) => { const v = deptMap[dept][s] || 0; rt += v; pdf.text(String(v), M + (si + 1) * dColW + dColW / 2, y, { align: 'center' }); });
      deptTotals[dept] = rt; pdf.setFont('helvetica', 'bold'); pdf.text(String(rt), M + 7 * dColW + dColW / 2, y, { align: 'center' }); pdf.setFont('helvetica', 'normal'); y += 6;
    }); y += 3;

    const bd = deptNames.reduce((a, b) => (deptTotals[a] || 0) >= (deptTotals[b] || 0) ? a : b, deptNames[0]);
    const qd = deptNames.reduce((a, b) => (deptTotals[a] || 0) <= (deptTotals[b] || 0) ? a : b, deptNames[0]);
    let dn2 = '"' + bd + '" has the highest complaint volume with ' + deptTotals[bd] + ' complaint(s). ';
    if (bd !== qd) dn2 += '"' + qd + '" has the fewest with ' + deptTotals[qd] + '. ';
    const dwn = deptNames.filter(d => (deptMap[d]['NEW'] || 0) > 0);
    if (dwn.length > 0) dn2 += 'Department(s) with untriaged NEW complaints: ' + dwn.join(', ') + '. These should be prioritized for initial review.';
    writeAnalysis(dn2);

    checkPage(20); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('8. Full Complaint Listing', M, y); y += 8;
    const tCols = ['ID', 'Title', 'Employee', 'Dept', 'Asset', 'Status', 'Created']; const tW = [14, 38, 30, 24, 32, 22, 20];
    const drawTH = () => { pdf.setFillColor(30, 30, 47); pdf.rect(M, y - 4, CW, 7, 'F'); pdf.setTextColor(255); pdf.setFontSize(7); pdf.setFont('helvetica', 'bold'); let x = M; tCols.forEach((c, i) => { pdf.text(c, x + 1, y); x += tW[i]; }); y += 5; pdf.setTextColor(0); pdf.setFont('helvetica', 'normal'); };
    drawTH(); const sorted = [...this.allComplaints].sort((a, b) => b.id - a.id); pdf.setFontSize(7);
    sorted.forEach((c, ri) => {
      if (y + 6 > H - 14) { pdf.addPage(); y = M; addFooter(); drawTH(); }
      if (ri % 2 === 0) { pdf.setFillColor(245, 245, 248); pdf.rect(M, y - 3.5, CW, 6, 'F'); }
      let x = M;
      ['#C-' + String(c.id).padStart(3, '0'), (c.title || '').substring(0, 25) + (c.title.length > 25 ? '...' : ''), (c.employee?.name || '-').substring(0, 20), (c.employee?.department?.name || '-').substring(0, 16), (c.asset?.name || '-').substring(0, 22), c.status, c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'].forEach((v, i) => { pdf.text(v, x + 1, y); x += tW[i]; }); y += 6;
    });

    y += 8; checkPage(50); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('9. Top Reporters', M, y); y += 8;
    const em: Record<string, { name: string; dept: string; count: number }> = {};
    this.allComplaints.forEach(c => { const k = String(c.employee?.id || 0); if (!em[k]) em[k] = { name: c.employee?.name || '-', dept: c.employee?.department?.name || '-', count: 0 }; em[k].count++; });
    const tr = Object.values(em).sort((a, b) => b.count - a.count).slice(0, 10);
    pdf.setFillColor(30, 30, 47); pdf.rect(M, y - 4, CW, 7, 'F'); pdf.setTextColor(255); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold');
    pdf.text('#', M + 5, y, { align: 'center' }); pdf.text('Employee', M + 30, y); pdf.text('Department', M + 90, y); pdf.text('Complaints', M + 145, y); y += 5;
    pdf.setTextColor(0); pdf.setFont('helvetica', 'normal');
    tr.forEach((r, i) => { checkPage(7); if (i % 2 === 0) { pdf.setFillColor(245, 245, 248); pdf.rect(M, y - 3.5, CW, 6, 'F'); } pdf.text(String(i + 1), M + 5, y, { align: 'center' }); pdf.text(r.name, M + 30, y); pdf.text(r.dept, M + 90, y); pdf.setFont('helvetica', 'bold'); pdf.text(String(r.count), M + 150, y); pdf.setFont('helvetica', 'normal'); y += 6; });
    y += 3;
    let topN = ''; if (tr.length > 0) { topN = 'The top reporter is ' + tr[0].name + ' (' + tr[0].dept + ') with ' + tr[0].count + ' complaint(s). '; if (tr.length > 1 && tr[0].count > tr[1].count * 2) topN += 'This employee files significantly more complaints than others, which may indicate a concentration of faulty assets in their department. '; const avg = total / Object.keys(em).length; topN += 'On average, each reporting employee has filed ' + avg.toFixed(1) + ' complaint(s).'; }
    writeAnalysis(topN);

    y += 6; checkPage(50);
    pdf.setDrawColor(30, 30, 47); pdf.setLineWidth(0.5); pdf.line(M, y, W - M, y); y += 8;
    pdf.setFontSize(12); pdf.setFont('helvetica', 'bold'); pdf.text('10. Conclusions & Recommendations', M, y); y += 7;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(40);

    let conc = '';
    if (resRate >= 70) conc += 'Overall performance is strong. The team is resolving the majority of complaints effectively. Focus should remain on maintaining response times and preventing recurrence of resolved issues. ';
    else if (resRate >= 40) conc += 'Performance is adequate but has room for improvement. Consider allocating additional resources to the complaint triage and resolution process to increase the resolution rate above 70%. ';
    else conc += 'The current resolution rate is concerning. A significant backlog of unresolved complaints exists. Immediate action is recommended: (1) prioritize triage of NEW complaints, (2) allocate dedicated support staff to IN_PROGRESS items, and (3) review rejected complaints for patterns. ';
    if (active > 5) conc += 'With ' + active + ' active complaints, the support queue is substantial. Consider implementing SLA targets for each status transition to ensure timely processing. ';
    const dhn = deptNames.filter(d => (deptMap[d]['NEW'] || 0) >= 2);
    if (dhn.length > 0) conc += 'Department(s) ' + dhn.join(', ') + ' have multiple untriaged complaints. Assign department responsibles to review and escalate these promptly. ';
    if (rejC > 0 && total > 0 && (rejC / total) > 0.15) conc += 'The rejection rate exceeds 15%, which suggests employees may need guidance on what constitutes a valid complaint, or that asset assignments need verification before complaints are filed. ';
    conc += 'This report covers ' + total + ' complaint(s) across ' + this.departments.length + ' department(s) and ' + Object.keys(em).length + ' reporting employee(s) as of ' + dateStr + '.';

    const cLines = pdf.splitTextToSize(conc, CW - 4);
    cLines.forEach((l: string) => { checkPage(6); pdf.text(l, M + 2, y); y += 4.5; });
    pdf.setTextColor(0); y += 10;

    checkPage(12); pdf.setDrawColor(200); pdf.line(M, y, W - M, y); y += 5;
    pdf.setFontSize(7); pdf.setTextColor(130);
    pdf.text('This report was auto-generated by Asset Complaint Hub. Data reflects the state of all complaints at the time of generation.', W / 2, y, { align: 'center' });

    pdf.save('complaint-report-' + now.toISOString().substring(0, 10) + '.pdf');
    this.exportingPdf = false;
  }
}