import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { LoginRequest } from '../../../models/models';

@Component({
  selector: 'app-user-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-login.component.html',
  styleUrls: ['./user-login.component.css']
})
export class UserLoginComponent implements OnInit {

  loginInput = '';
  password = '';
  loading = false;
  errorMessage: string | null = null;
  showBreachModal = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['breach'] === 'true') this.showBreachModal = true;
    });
  }

  onLogin(form: NgForm): void {
    if (form.invalid) {
      Object.values(form.controls).forEach(c => c.markAsTouched());
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    const req: LoginRequest = { loginInput: this.loginInput, password: this.password };

    this.authService.login(req).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/assets']);
      },
      error: err => {
        this.loading = false;
        if (err.status === 403) this.router.navigate(['/pending']);
        else if (err.status === 401) this.errorMessage = 'Invalid credentials';
        else this.errorMessage = 'Login failed. Please try again later.';
      }
    });
  }

  goToRegister(): void { this.router.navigate(['/register']); }
  goToForgotPassword(): void { this.router.navigate(['/pending/forgot']); }
  closeBreachModal(): void { this.showBreachModal = false; this.router.navigate(['/login']); }
}
