import { Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { PersonalFormComponent } from './personal-form/personal-form.component';
import { ContactFormComponent } from './contact-form/contact-form.component';
import { FormValidSubmitDirective } from './directives/form-valid-submit.directive';
import {Form1} from "./model";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, JsonPipe, PersonalFormComponent, ContactFormComponent, FormValidSubmitDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  activeTab = signal(0);


  form: FormGroup<Form1> = this.fb.group({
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

  /**
   * 切換目前的頁籤
   * @param index - 頁籤索引
   */
  switchTab(index: number): void {
    this.activeTab.set(index);
  }

  /**
   * 送出表單（由 formValidSubmit 驗證通過後觸發）
   * @param formData - 驗證通過的表單資料
   */
  submit(formData: ReturnType<typeof this.form.getRawValue>): void {
    console.log('submit payload', formData);
  }
}
