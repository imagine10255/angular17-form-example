---
name: ng-zorro-ui
description: 使用 ng-zorro-antd 元件庫建立 Angular UI。當需要建立表單、卡片、按鈕、排版佈局或處理 UI 元件時使用此 skill。
metadata:
  version: "1.0"
  framework: angular
  ui-library: ng-zorro-antd
---

# ng-zorro-antd UI 開發指南

## 套件引用

使用 standalone component 直接引入所需元件：

```typescript
import {NzCardComponent} from 'ng-zorro-antd/card';
import {NzRowDirective, NzColDirective} from 'ng-zorro-antd/grid';
import {NzSpaceComponent, NzSpaceItemDirective} from 'ng-zorro-antd/space';
import {NzDividerComponent} from 'ng-zorro-antd/divider';
import {NzFormControlComponent, NzFormDirective} from 'ng-zorro-antd/form';
import {NzInputDirective} from 'ng-zorro-antd/input';
import {NzButtonComponent, NzButtonGroupComponent} from 'ng-zorro-antd/button';
import {NzIconDirective} from 'ng-zorro-antd/icon';
import {NzTypographyComponent} from 'ng-zorro-antd/typography';
```

## 常用元件

### Card (卡片容器)

```html
<nz-card [nzLoading]="!data">
  @if (data) {
    <!-- 內容 -->
  }
</nz-card>
```

### Grid (柵格系統)

```html
<div nz-row>
  <div nz-col nzSpan="22">主要內容</div>
  <div nz-col nzSpan="22" nzOffset="1">縮排內容</div>
</div>

<div nz-row nzAlign="middle">
  <!-- 垂直對齊 -->
</div>
```

### Space (間距排列)

```html
<nz-space>
  <div *nzSpaceItem class="title">標題</div>
  <div *nzSpaceItem>{{ value }}</div>
</nz-space>
```

### Divider (分隔線)

```html
<nz-divider />
```

### Form (表單)

```html
<form nz-form [formGroup]="myForm" (ngSubmit)="onSubmit()">
  <nz-form-control [nzErrorTip]="errorTpl">
    <input nz-input formControlName="fieldName" />
    <ng-template #errorTpl let-control>
      @if (control.hasError('required')) {
        必填欄位
      }
      @if (control.hasError('minlength')) {
        長度不足
      }
    </ng-template>
  </nz-form-control>
</form>
```

### Button (按鈕)

```html
<button nz-button nzType="default">預設</button>
<button nz-button nzType="text" nzSize="small">
  <i nz-icon nzType="edit" nzTheme="outline"></i>
</button>

<nz-button-group>
  <nz-space>
    <div>
      <button nz-button nzType="text" nzSize="small" [disabled]="isLoading">
        <span nz-typography nzType="success">
          <i nz-icon nzType="check" nzTheme="outline"></i>
        </span>
      </button>
    </div>
    <div>
      <button nz-button nzType="text" nzSize="small">
        <span nz-typography nzType="danger">
          <i nz-icon nzType="close" nzTheme="outline"></i>
        </span>
      </button>
    </div>
  </nz-space>
</nz-button-group>
```

### Icon (圖標)

```html
<i nz-icon nzType="edit" nzTheme="outline"></i>
<i nz-icon nzType="check" nzTheme="outline"></i>
<i nz-icon nzType="close" nzTheme="outline"></i>
<i nz-icon nzType="loading"></i>
```

### Typography (文字排版)

```html
<span nz-typography nzType="success">成功文字</span>
<span nz-typography nzType="danger">危險文字</span>
```

## 排版模式

### 標題-值 水平排列

```html
<nz-space>
  <div *nzSpaceItem class="title">標題</div>
  <div *nzSpaceItem>{{ value }}</div>
</nz-space>
```

### 區塊分隔結構

```html
<nz-card>
  <div nz-row>
    <nz-space>
      <div *nzSpaceItem class="title">區塊一</div>
      <div *nzSpaceItem>內容</div>
    </nz-space>
  </div>
  <nz-divider />
  <div nz-row>
    <nz-space>
      <div *nzSpaceItem class="title">區塊二</div>
      <div *nzSpaceItem>內容</div>
    </nz-space>
  </div>
</nz-card>
```

### 縮排子項目

```html
<div nz-row>
  <div nz-col nzSpan="22" class="title">主標題</div>
  <div nz-col nzSpan="22" nzOffset="1">
    <nz-space>
      <div *nzSpaceItem class="title">子標題</div>
      <div *nzSpaceItem>內容</div>
    </nz-space>
  </div>
</div>
```

## 樣式慣例

```less
.title {
  color: #6c757d !important;
}

.nicknameControl {
  flex-direction: row;
  align-items: center;
}
```

## 控制流語法

使用 Angular 新版控制流：

```html
@if (condition) {
  <div>顯示內容</div>
}

<ng-container *ngIf="mutation.state | async as state">
  @if (state.isLoading) {
    <i nz-icon nzType="loading"></i>
  }
  @if (!state.isLoading) {
    <i nz-icon nzType="check" nzTheme="outline"></i>
  }
</ng-container>
```
