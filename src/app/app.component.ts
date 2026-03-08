import { Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PersonalFormComponent } from './personal-form/personal-form.component';
import { ContactFormComponent } from './contact-form/contact-form.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, JsonPipe, PersonalFormComponent, ContactFormComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  activeTab = signal(0);

  form = this.fb.group({
    personal: this.fb.group({
      name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(50)]),
      birthday: this.fb.nonNullable.control('', [Validators.required])
    }),
    contact: this.fb.group({
      email: ['', [Validators.email]],
      phone: ['', [Validators.pattern(/^09\d{8}$/)]]
    })
  });

  constructor(private fb: FormBuilder) {}

  switchTab(index: number): void {
    this.activeTab.set(index);
  }

  submit(): void {
    this.form.markAllAsTouched();
    this.form.updateValueAndValidity();

    if (this.form.invalid) {
      alert('表單驗證未通過，請檢查各頁籤欄位。');
      return;
    }
    console.log('submit payload', this.form.getRawValue());
    alert('送出成功！請開 console 檢視 payload');
  }
}
