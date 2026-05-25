# Asset Complaint Hub — Admin Interface

Angular 17 admin dashboard for managing complaints, employees, departments, and assets.

## Setup

```bash
npm install
ng serve --port 3000
```

Navigate to `http://localhost:3000/`.

## Features

- Global complaint dashboard with filtering by status, department, and text search
- Complaint details with workflow timeline, comments, status management, and transfer
- Stats & Reports with Plotly.js charts and PDF export
- Pending account approval/rejection
- Employee, department, and asset CRUD management
- Automatic complaint transfer on asset reassignment

## Tech Stack

- Angular 17 (standalone components)
- Angular Material + Bootstrap 5
- Plotly.js (CDN) for charts
- jsPDF + html2canvas for PDF report generation
- Session-based authentication (JSESSIONID cookies)

## Backend

Requires the Spring Boot backend running on `http://localhost:8080`.
