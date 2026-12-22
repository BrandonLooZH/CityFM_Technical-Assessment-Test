import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UI_CONFIG } from '../../config/ui-config';
import { NotificationService } from '../../components/notification/Service/notification.service';
import { LoginServices } from './service/login-services.services';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private _Fb = inject(FormBuilder);
  private _LoginServices = inject(LoginServices);
  private _Router = inject(Router);
  private _Notify = inject(NotificationService);

  protected _Loading = signal(false);
  protected _ErrorMessage = signal('');
  protected _Submitted = signal(false);

  protected _LoginForm = this._Fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  ngOnInit(): void {
    this._LoginServices.logout();
  }

  protected onSubmit(): void {
    if (this._Loading()) return;

    this._Submitted.set(true);
    this._ErrorMessage.set('');
    if (this._LoginForm.invalid) return;

    this._Loading.set(true);
    const { username, password } = this._LoginForm.getRawValue();

    this._LoginServices.login({ _username: username, _password: password }).subscribe({
      next: () => {
        this._Notify.success(UI_CONFIG.toasts.loginSuccess);
        this._Router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this._Loading.set(false);
        this._ErrorMessage.set(
          err.error?.error ?? "Couldn't sign you in. Check your connection and try again.",
        );
      },
    });
  }
}
