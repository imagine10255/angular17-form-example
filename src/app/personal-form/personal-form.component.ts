import { Component, inject } from '@angular/core';
import { ControlContainer, FormGroup, FormGroupName, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-personal-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './personal-form.component.html',
  styleUrl: './personal-form.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupName }]
})
export class PersonalFormComponent {
  private cc = inject(ControlContainer);

  /**
   * 取得父層注入的 FormGroup
   * @returns 個人資訊表單群組
   */
  get group(): FormGroup {
    return this.cc.control as FormGroup;
  }
}
