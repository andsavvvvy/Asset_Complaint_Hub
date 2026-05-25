# Asset Complaint Hub — User Interface

Angular 17 employee-facing interface for reporting and tracking asset complaints.

## Setup

```bash
npm install
ng serve
```

Navigate to `http://localhost:8081/`.

## Features

- Employee registration with ID scan upload and pending approval flow
- Asset dashboard with card grid showing assigned assets and active complaints
- Complaint creation, tracking, and comment thread
- Complaint details with workflow timeline and status tracking
- Profile management with password reset (triggers re-approval)

## Tech Stack

- Angular 17 (standalone components)
- Angular Material + Bootstrap 5
- Session-based authentication (JSESSIONID cookies)

## Backend

Requires the Spring Boot backend running on `http://localhost:8080`.
