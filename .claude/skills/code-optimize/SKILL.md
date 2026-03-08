---
name: code-optimize
description: 代碼優化規範。當需要重構、優化或審查代碼品質時使用此 skill。確保代碼符合單一職責、可讀性與維護性。
metadata:
  version: "1.0"
  framework: angular
---

# 代碼優化規範

## 1. 註解規範

所有 `@Input`、`@Output` 和方法（含 `private`，不含生命週期）必須加上 JSDoc 註解。

### 屬性註解
```typescript
/** 是否展開選單 */
@Input() isExpand = true;

/** 選單項目列表 */
@Input() items: MenuItem[] = [];
```

### 方法註解（必須包含 @param 和 @returns）

```typescript
// ✅ 正確：完整的方法註解
/**
 * 切換選單狀態
 * @param status - 目標狀態
 * @returns 是否切換成功
 */
toggleMenu(status: boolean): boolean {
    // ...
}

/**
 * 取得可見項目
 * @returns 過濾後的可見項目陣列
 */
getVisibleItems(): MenuItem[] {
    return this.items.filter(item => item.isVisible);
}

/**
 * 計算項目總價
 * @param items - 項目陣列
 * @param discount - 折扣比例（0-1）
 * @returns 計算後的總價
 */
calculateTotal(items: Item[], discount: number): number {
    return items.reduce((sum, item) => sum + item.price, 0) * (1 - discount);
}

// ❌ 錯誤：缺少 @param 和 @returns
/**
 * 切換選單狀態
 */
toggleMenu(status: boolean): boolean {
    // ...
}

// ❌ 錯誤：完全沒有註解
toggleMenu(status: boolean): boolean {
    // ...
}
```

### 無參數或 void 回傳

```typescript
// 無參數時省略 @param，void 回傳時省略 @returns
/**
 * 重置選單狀態 
 */
reset(): void {
    this.isExpand = false;
}

// 有參數但無回傳
/**
 * 更新選單位置
 * @param offset - 偏移量（像素）
 */
updatePosition(offset: number): void {
    this.position = offset;
}
```

## 2. 早期返回模式 (Early Return)

避免 `if-else` 巢狀，改用早期返回提升可讀性：

```typescript
// ❌ 錯誤：if-else 巢狀
private updatePosition(): void {
    if (this.container) {
        if (this.isExpand) {
            const target = this.findTarget();
            if (target) {
                this.offset = target.offsetTop;
            } else {
                this.offset = 0;
            }
        } else {
            this.offset = 0;
        }
    } else {
        this.offset = 0;
    }
}

// ✅ 正確：早期返回
private updatePosition(): void {
    if (!this.container) {
        this.offset = 0;
        return;
    }

    if (!this.isExpand) {
        this.offset = 0;
        return;
    }

    const target = this.findTarget();
    if (!target) {
        this.offset = 0;
        return;
    }

    this.offset = target.offsetTop;
}
```

## 3. 函數式陣列操作

避免 `push`，優先使用 `map`、`filter`、`reduce` 等函數式方法：

```typescript
// ❌ 錯誤：使用 push
getVisibleItems(): Item[] {
    const result: Item[] = [];
    for (const item of this.items) {
        if (item.isVisible) {
            result.push({
                ...item,
                label: item.name.toUpperCase()
            });
        }
    }
    return result;
}

// ✅ 正確：函數式寫法
getVisibleItems(): Item[] {
    return this.items
        .filter(item => item.isVisible)
        .map(item => ({
            ...item,
            label: item.name.toUpperCase()
        }));
}

// ✅ 正確：需要累加時使用 reduce
getTotalPrice(): number {
    return this.items.reduce((sum, item) => sum + item.price, 0);
}
```

## 4. 檔案分離原則

樣式、模板與邏輯必須分離至獨立檔案：

```
component/
├── my-component.component.ts      # 邏輯
├── my-component.component.html    # 模板
└── my-component.component.scss    # 樣式
```

```typescript
// ❌ 錯誤：內聯模板與樣式
@Component({
    selector: 'app-my-component',
    template: `<div class="container">...</div>`,
    styles: [`.container { padding: 16px; }`]
})

// ✅ 正確：外部檔案
@Component({
    selector: 'app-my-component',
    templateUrl: './my-component.component.html',
    styleUrls: ['./my-component.component.scss']
})
```

## 5. 棄用標記

未被使用的代碼必須標記 `@deprecated` 並說明替代方案：

```typescript
/**
 * @deprecated 請改用 `newMethod()`，將於 v2.0 移除
 */
oldMethod(): void {
    console.warn('oldMethod is deprecated, use newMethod instead');
    this.newMethod();
}

/**
 * @deprecated 請改用 `isExpand`
 */
@Input() expanded = true;
```

## 6. 單一職責原則 (SRP)

每個類別、方法只負責一件事：

### 類別職責分離

```typescript
// ❌ 錯誤：混合多個職責
export class MenuComponent {
    // 職責1: UI 渲染
    @Input() items: MenuItem[] = [];

    // 職責2: 拖動邏輯
    private isDragging = false;
    onDragStart() { /* ... */ }
    onDragMove() { /* ... */ }
    onDragEnd() { /* ... */ }

    // 職責3: 通知管理
    notifications: Notification[] = [];
    showNotification() { /* ... */ }
    hideNotification() { /* ... */ }
}

// ✅ 正確：分離職責
export class MenuComponent {
    /** 選單項目 */
    @Input() items: MenuItem[] = [];

    /** 是否正在拖動（由父元件傳入） */
    @Input() isDragging = false;

    /** 通知項目（由父元件傳入） */
    @Input() notification: Notification | null = null;
}

// 拖動邏輯抽離至 Directive 或 Service
@Directive({ selector: '[appDraggable]' })
export class DraggableDirective { /* ... */ }

// 通知邏輯抽離至 Service
@Injectable()
export class NotificationService { /* ... */ }
```

### 控制邏輯由父組件管理

子組件只負責「做一件事」，控制邏輯由父組件管理：

```typescript
// ❌ 錯誤：子組件自己管理循序播放邏輯
export class IconComponent {
    @Input() animationDelay = 0;           // 子組件自己算延遲
    @Input() animationCycleDuration = 0;   // 子組件自己算週期

    private scheduleNextCycle(): void {
        // 子組件自己管理何時播放
        setTimeout(() => this.play(), this.animationCycleDuration);
    }
}

// ✅ 正確：子組件只負責播放，父組件控制順序
export class IconComponent {
    @Input() isPlaying = false;  // 父組件說播就播
    @Output() animationComplete = new EventEmitter<void>();  // 播完通知父組件

    // 子組件職責單純：播放動畫、發出完成事件
}

export class MenuComponent {
    currentPlayingIndex = 0;

    // 父組件決定誰該播放
    isButtonPlaying(index: number): boolean {
        return this.currentPlayingIndex === index;
    }

    // 父組件處理完成事件，決定下一個
    onButtonAnimationComplete(index: number): void {
        this.currentPlayingIndex = (this.currentPlayingIndex + 1) % this.items.length;
    }
}
```

## 7. 方法長度限制

單一方法不超過 20 行，超過則拆分：

```typescript
// ❌ 錯誤：方法過長
processData(): void {
    // 驗證
    if (!this.data) return;
    if (!this.data.items) return;

    // 過濾
    const filtered = this.data.items.filter(/* ... */);

    // 轉換
    const transformed = filtered.map(/* ... */);

    // 排序
    const sorted = transformed.sort(/* ... */);

    // 更新
    this.result = sorted;
    this.updateUI();
    this.notifyParent();
}

// ✅ 正確：拆分為小方法
processData(): void {
    if (!this.isValidData()) return;

    this.result = this.transformData(this.data.items);
    this.updateUI();
    this.notifyParent();
}

private isValidData(): boolean {
    return !!this.data?.items;
}

private transformData(items: Item[]): Item[] {
    return items
        .filter(item => item.isActive)
        .map(item => ({ ...item, processed: true }))
        .sort((a, b) => a.order - b.order);
}
```

## 8. 命名規範

```typescript
// 布林值使用 is/has/can/should 前綴
isExpand: boolean;
hasNotification: boolean;
canEdit: boolean;
shouldUpdate: boolean;

// 事件使用動詞過去式或現在式
@Output() menuToggled = new EventEmitter<boolean>();  // 已切換
@Output() itemClick = new EventEmitter<Item>();       // 點擊時

// 私有方法加底線或使用 private
private updatePosition(): void { }
private _internalState = false;
```

## 9. 禁止使用 any

如果是 global 方法，例如 window 下的自定義，需定義在 src/types/global.d.ts 中

其他情況需提供 型別，如果是自己使用的，放在自己歸屬的路徑下

如果不屬於誰的，屬於專案本身，則放在共用的地方


## 10. 效能考慮

優先順序為閱讀性，次要為效能考慮，避免造成頻繁渲染的寫法


## 快速檢查清單

優化代碼時，逐項確認：

- [ ] 所有 `@Input`、`@Output`、方法（含 `private`）都有 JSDoc 註解
- [ ] 沒有超過 2 層的 `if-else` 巢狀
- [ ] 沒有使用 `array.push()`，改用 `map`/`filter`/`reduce`
- [ ] 模板、樣式、邏輯分離至獨立檔案
- [ ] 未使用的代碼標記 `@deprecated`
- [ ] 每個類別/方法只有單一職責
- [ ] 方法不超過 20 行
- [ ] 命名符合規範
- [ ] 型別規範
- [ ] 效能考慮
