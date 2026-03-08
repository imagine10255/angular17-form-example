import { Component, inject } from '@angular/core';
import { ControlContainer, FormGroup, FormGroupName, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupName }]
})
export class ContactFormComponent {
  private cc = inject(ControlContainer);

  /**
   * 取得父層注入的 FormGroup
   * @returns 聯絡方式表單群組
   */
  get group(): FormGroup {
    return this.cc.control as FormGroup;
  }
}
