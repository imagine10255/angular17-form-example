---
name: ng-zorro-modal
description: 使用 ng-zorro-antd 建立 Modal 光箱元件。當需要建立對話框、確認框、表單光箱時使用此 skill。
metadata:
  version: "1.0"
  framework: angular
  ui-library: ng-zorro-antd
---

# Modal 光箱開發指南

## 目錄結構

Modal 放置於 `src/app/modals/` 目錄下，每個 modal 為獨立資料夾：

```
src/app/modals/
└── {modal-name}/
    ├── index.ts                          # 匯出
    ├── {modal-name}.component.ts         # 組件
    ├── {modal-name}.component.html       # 模板
    └── {modal-name}.service.ts           # 服務（程式化開啟）
```

## 服務模式 (Service)

使用 `NzModalService.create()` 程式化開啟 modal：

```typescript
import {inject, Injectable} from '@angular/core';
import {TranslateService} from '@ngx-translate/core';
import {NzModalService} from 'ng-zorro-antd/modal';

import {MyModalComponent} from './my-modal.component';

@Injectable({
    providedIn: 'root'
})
export class MyModalService {
    private nzModalService = inject(NzModalService);
    private translateService = inject(TranslateService);

    open(): void {
        const modalRef = this.nzModalService.create<MyModalComponent>({
            nzTitle: this.translateService.instant('Modal.Title'),
            nzContent: MyModalComponent,
            nzWidth: 520,
            nzOkText: this.translateService.instant('Common.Confirm'),
            nzCancelText: this.translateService.instant('Common.Cancel'),
            nzOnOk: (componentInstance) => {
                componentInstance.submitForm();
                return false; // 阻止自動關閉，由 component 控制
            },
            nzOkDisabled: true,
        });

        // 訂閱表單狀態更新按鈕
        const componentInstance = modalRef.getContentComponent();
        if (componentInstance) {
            componentInstance.myForm.statusChanges.subscribe(() => {
                modalRef.updateConfig({
                    nzOkDisabled: componentInstance.myForm.invalid
                });
            });

            // 訂閱 mutation 狀態更新 loading
            componentInstance.mutation.state.subscribe(state => {
                modalRef.updateConfig({
                    nzOkLoading: state.isLoading
                });
            });
        }
    }
}
```

## 組件模式 (Component)

```typescript
import {AsyncPipe} from '@angular/common';
import {Component, inject} from '@angular/core';
import {FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {UntilDestroy, untilDestroyed} from '@ngneat/until-destroy';
import {TranslatePipe} from '@ngx-translate/core';
import {NzFormControlComponent, NzFormDirective, NzFormItemComponent, NzFormLabelComponent} from 'ng-zorro-antd/form';
import {NzColDirective, NzRowDirective} from 'ng-zorro-antd/grid';
import {NzInputDirective} from 'ng-zorro-antd/input';
import {NzModalRef} from 'ng-zorro-antd/modal';
import {tap} from 'rxjs/operators';

@UntilDestroy()
@Component({
    selector: 'my-modal',
    templateUrl: './my-modal.component.html',
    standalone: true,
    imports: [
        AsyncPipe,
        FormsModule, ReactiveFormsModule, NzFormDirective,
        NzFormControlComponent, NzFormItemComponent, NzFormLabelComponent,
        NzInputDirective, NzColDirective, NzRowDirective,
        TranslatePipe
    ],
})
export class MyModalComponent {
    myForm: UntypedFormGroup;

    private modalRef = inject(NzModalRef);
    private formBuilder = inject(UntypedFormBuilder);

    constructor() {
        this.myForm = this.formBuilder.group({
            fieldName: [null, [Validators.required]],
        });
    }

    submitForm(): void {
        this.markAllAsDirty();
        if (!this.myForm.valid) return;

        // 呼叫 API 後關閉
        this.modalRef.close();
    }

    private markAllAsDirty(): void {
        Object.values(this.myForm.controls).forEach(control => {
            control.markAsDirty();
            control.updateValueAndValidity();
        });
    }
}
```

## 模板模式 (Template)

使用柵格系統控制標籤和輸入框寬度：

```html
<form nz-form [formGroup]="myForm" (ngSubmit)="submitForm()">
  <nz-form-item>
    <nz-form-label [nzSpan]="7" nzRequired>{{ "Label.Field" | translate }}</nz-form-label>
    <nz-form-control [nzSpan]="12" nzHasFeedback [nzErrorTip]="errorTpl">
      <input nz-input formControlName="fieldName" />
    </nz-form-control>
  </nz-form-item>
</form>

<ng-template #errorTpl let-control>
  @if (control.hasError('required')) {
    {{ "Error.Required" | translate }}
  }
  @if (control.hasError('minlength')) {
    {{ "Error.MinLength" | translate }}
  }
</ng-template>
```

## 匯出檔案 (index.ts)

```typescript
export {MyModalComponent} from './my-modal.component';
export {MyModalService} from './my-modal.service';
```

## 使用方式

在其他組件中注入服務並呼叫：

```typescript
import {inject} from '@angular/core';
import {MyModalService} from '@modals/my-modal';

export class SomeComponent {
    private myModalService = inject(MyModalService);

    openModal(): void {
        this.myModalService.open();
    }
}
```

## NzModalService.create 常用配置

| 屬性 | 說明 |
|------|------|
| `nzTitle` | 標題 |
| `nzContent` | 內容組件 |
| `nzWidth` | 寬度（預設 520） |
| `nzOkText` | 確認按鈕文字 |
| `nzCancelText` | 取消按鈕文字 |
| `nzOkDisabled` | 禁用確認按鈕 |
| `nzOkLoading` | 確認按鈕載入中 |
| `nzOnOk` | 確認回調（return false 阻止關閉） |
| `nzOnCancel` | 取消回調 |
