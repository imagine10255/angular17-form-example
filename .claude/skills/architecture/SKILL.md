---
name: angular-architecture
description: Angular 檔案結構與單一職責設計原則。當需要決定程式碼放置位置、拆分檔案、設計模組結構時使用此 skill。
metadata:
  version: "1.0"
  framework: angular
---

# Angular 檔案結構與單一職責原則

## 單一職責原則 (Single Responsibility Principle)

每個檔案只負責一件事，依據職責拆分：

| 職責 | 檔案命名 | 說明 |
|------|----------|------|
| 組件邏輯 | `*.component.ts` | UI 互動、生命週期 |
| 模板 | `*.component.html` | HTML 結構 |
| 樣式 | `*.component.less` | 樣式定義 |
| 服務 | `*.service.ts` | 業務邏輯、API 呼叫 |
| 驗證器 | `*.validators.ts` | 表單驗證規則 |
| 常數 | `*.constants.ts` | 常數定義 |
| 型別 | `*.model.ts` | TypeScript 型別定義 (interface, type) |
| 工具 | `*.utils.ts` | 工具函式 |

## 功能資料夾結構

相關檔案放在同一功能資料夾內，保持內聚性：

```
feature-name/
├── index.ts                    # 匯出
├── feature-name.component.ts   # 組件
├── feature-name.component.html # 模板
├── feature-name.component.less # 樣式
├── feature-name.service.ts     # 服務（如需要）
├── feature-name.validators.ts  # 驗證器（如需要）
├── feature-name.constants.ts   # 常數（如需要）
└── feature-name.model.ts       # 型別（如需要）
```

## 範例：Modal 光箱

```
change-manager-password-modal/
├── index.ts
├── change-manager-password-modal.component.ts
├── change-manager-password-modal.component.html
├── change-manager-password-modal.service.ts
└── change-manager-password-modal.validators.ts   ← 驗證器獨立成檔
```

**validators.ts 內容：**

```typescript
import {Validators, ValidatorFn} from '@angular/forms';

export const PASSWORD_VALIDATORS: ValidatorFn[] = [
    Validators.required,
    Validators.minLength(6),
    Validators.maxLength(50),
    Validators.pattern(/^[A-Za-z0-9_]+$/)
];
```

**component.ts 引入：**

```typescript
import {PASSWORD_VALIDATORS} from './change-manager-password-modal.validators';

// 使用
this.formBuilder.group({
    password: [null, PASSWORD_VALIDATORS],
});
```

## 判斷原則

### 放在功能資料夾內（專屬）

- 只有該功能使用
- 與該功能強相關
- 不需要被其他地方複用

### 放在共用資料夾（@shared / @core）

- 多處使用
- 通用性質
- 跨功能共用

## 共用資料夾結構

```
src/app/
├── @core/              # 核心（單例服務、全域設定）
│   ├── models/         # 資料模型 (interface, type)
│   ├── services/       # 核心服務
│   └── interceptors/   # HTTP 攔截器
│
├── @shared/            # 共用（多處使用）
│   ├── components/     # 共用組件
│   ├── directives/     # 共用指令
│   ├── pipes/          # 共用管道
│   ├── validators/     # 共用驗證器
│   └── utils/          # 共用工具函式
│
└── pages/              # 頁面功能模組
    └── feature/
        └── dialog/     # 該頁面專屬的對話框
```

## 避免的做法

```typescript
// ❌ 不好：驗證規則寫在 component 內
@Component({...})
export class MyComponent {
    // 驗證規則不應該與組件邏輯混在一起
    private readonly validators = [Validators.required, ...];
}

// ❌ 不好：專屬的驗證規則放到共用資料夾
// @shared/validators/change-password.validators.ts
// 只有一個地方用，不應該放共用

// ✅ 好：專屬的驗證規則放在同一功能資料夾
// change-manager-password-modal/change-manager-password-modal.validators.ts
```
