import { Component } from '@angular/core';
import { ControlContainer, FormGroupName, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-personal-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <fieldset>
      <legend>個人資訊</legend>

      <div class="form-group">
        <label for="name">姓名 *</label>
        <input id="name" formControlName="name" placeholder="請輸入姓名" />
      </div>

      <div class="form-group">
        <label for="birthday">生日 *</label>
        <input id="birthday" type="date" formControlName="birthday" />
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
export class PersonalFormComponent {}
