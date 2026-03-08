import { Component } from '@angular/core';
import { ControlContainer, FormGroupName, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <fieldset>
      <legend>聯絡方式</legend>

      <div class="form-group">
        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" placeholder="example@domain.com" />
      </div>

      <div class="form-group">
        <label for="phone">手機</label>
        <input id="phone" formControlName="phone" placeholder="09xxxxxxxx" />
      </div>
    </fieldset>
  `,
  styles: [`
    fieldset {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 16px;
    }
    legend { font-weight: bold; }
    .form-group {
      margin-bottom: 12px;
    }
    .form-group label {
      display: block;
      margin-bottom: 4px;
      font-weight: 500;
    }
    .form-group input {
      width: 100%;
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-sizing: border-box;
    }
    .form-group input.ng-invalid.ng-touched {
      border-color: red;
    }
  `],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupName }]
})
export class ContactFormComponent {}
