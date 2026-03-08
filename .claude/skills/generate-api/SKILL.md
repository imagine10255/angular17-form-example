---
name: api-integration
description: 從 Apifox 生成 API 程式碼。當需要新增或更新 API 時使用此 skill。
metadata:
  version: "1.0"
  tool: bitstack-ng-query-codegen-openapi
---

# API 串接指南

本專案使用 ntk-query（類似 RTK Query）進行 API 串接。

## 1. 生成 API 程式碼

### 前置步驟（人工操作）

1. 開啟 Apifox 專案
2. 新增或修改 API 定義
3. 啟動本地 Mock 服務（確保 `http://127.0.0.1:4523` 可存取）

### 執行指令

```bash
npm run generate:api
```

### 輸出位置

```
src/app/@core/api/micro/
├── {groupName}/
│   ├── types.ts              # 型別定義（自動生成）
│   ├── query.generated.ts    # QueryService（自動生成）
│   ├── enhanceEndpoints.ts   # ApiService（自動生成）
│   └── index.ts              # 匯出
```

## 2. Query（查詢資料）

用於讀取資料，有快取機制。

### 基本用法

```typescript
import {AccountQueryService} from '@core/api/micro';

export class MyComponent implements OnInit {
    private queryService = inject(AccountQueryService);

    // 建立 Query（class field）
    userInfoQuery$ = this.queryService.postAgentAccountGetUserInfoQuery({
        variables: {body: {}},
        config: {refetchOnMountOrArgChange: false}
    });

    ngOnInit() {
        // 訂閱 Query 狀態
        this.userInfoQuery$.pipe(
            untilDestroyed(this),
            filter(state => state.isSuccess && !!state.data),
            tap(state => {
                this.userInfo = state.data.returnObject;
            })
        ).subscribe();
    }
}
```

### QueryState 狀態

```typescript
interface QueryState<T> {
    data?: T;                    // 回傳資料
    error?: any;                 // 錯誤訊息
    isLoading: boolean;          // 首次載入中
    isFetching: boolean;         // 重新獲取中
    isSuccess: boolean;          // 成功
    isError: boolean;            // 失敗
    isUninitialized: boolean;    // 尚未初始化
    isStale: boolean;            // 資料已過期
    refetch: () => void;         // 強制重取（清除快取）
    invalidate: () => void;      // 標記過期
}
```

### 在 Template 使用

```html
<nz-card [nzLoading]="!(userInfoQuery$ | async)?.isSuccess">
  @if ((userInfoQuery$ | async); as state) {
    @if (state.isSuccess) {
      {{ state.data.returnObject.nickname }}
    }
    @if (state.isError) {
      載入失敗
    }
  }
</nz-card>
```

### Query Config 選項

```typescript
{
    variables: {body: {...}},
    config: {
        refetchOnMountOrArgChange: false,  // 是否在 mount 或參數變更時重新獲取
        keepUnusedDataFor: 60,             // 未使用資料保留秒數
    }
}
```

## 3. Mutation（修改資料）

用於新增/修改/刪除資料，無快取。

### 基本用法

```typescript
export class MyComponent {
    private queryService = inject(AccountQueryService);

    // 建立 Mutation（class field）
    changeNicknameMutation = this.queryService.postAgentAccountChangeNicknameMutation();

    changeNickname(): void {
        this.changeNicknameMutation.mutate({
            variables: {body: {nickname: 'newName'}}
        }).pipe(
            untilDestroyed(this),
            tap(() => {
                // 成功處理
            })
        ).subscribe();
    }
}
```

### MutationResponse 介面

```typescript
interface MutationResponse<TData, TArgs, TError> {
    state: Observable<MutationState<TError>>;  // 狀態 Observable
    mutate: (args: TArgs) => Observable<TData>; // 執行 mutation
    reset: () => void;                          // 重置狀態
}
```

### MutationState 狀態

```typescript
interface MutationState<TError> {
    error?: TError;
    isLoading: boolean;
    isSuccess: boolean;
    isError: boolean;
    isUninitialized: boolean;
}
```

### 在 Template 使用 Mutation 狀態

```html
<ng-container *ngIf="changeNicknameMutation.state | async as state">
  <button nz-button [disabled]="state.isLoading">
    @if (state.isLoading) {
      <i nz-icon nzType="loading"></i>
    }
    @if (!state.isLoading) {
      儲存
    }
  </button>
</ng-container>
```

## 4. LazyQuery（延遲查詢）

手動觸發的查詢，適合條件式載入。

```typescript
userInfoLazyQuery = this.queryService.postAgentAccountGetUserInfoLazyQuery();

loadData(): void {
    this.userInfoLazyQuery.trigger({
        variables: {body: {}}
    }, {skipCache: true}).subscribe(data => {
        // 處理資料
    });
}
```

## 5. 常見模式

### CRUD 操作

```typescript
// Create
createMutation = this.queryService.postCreateItemMutation();

// Read (Query)
listQuery$ = this.queryService.postGetListQuery({
    variables: {body: {page: 1, pageSize: 10}}
});

// Update
updateMutation = this.queryService.postUpdateItemMutation();

// Delete
deleteMutation = this.queryService.postDeleteItemMutation();
```

### 列表 + 搜尋

```typescript
// 搜尋參數變更時重新查詢
searchForm = this.fb.group({keyword: ['']});

listQuery$ = this.queryService.postGetListQuery({
    variables: {body: this.searchForm.value},
    config: {refetchOnMountOrArgChange: true}  // 參數變更時重取
});

search(): void {
    // 更新 variables 會觸發重新查詢
}
```

### Mutation 後重新整理列表

```typescript
createItem(): void {
    this.createMutation.mutate({
        variables: {body: {...}}
    }).pipe(
        tap(() => {
            // 方法 1: 強制重取
            this.listQuery$.refetch();

            // 方法 2: 標記過期（有訂閱者時自動重取）
            // this.listQuery$.invalidate();
        })
    ).subscribe();
}
```
