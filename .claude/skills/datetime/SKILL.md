---
name: datetime
description: 日期時間處理方式與工具套件。當需要處理日期格式化、解析、URL 參數序列化時使用此 skill。
metadata:
  version: "1.0"
  framework: angular
---

# 日期時間處理

## 使用套件

本專案統一使用 **dayjs** 處理日期時間操作：

```typescript
import dayjs from 'dayjs';
```

## 常用操作

### 格式化日期

```typescript
import {DATE_FORMAT} from '@core/utils';

// 格式化為字串
dayjs(date).format(DATE_FORMAT);  // e.g. "2024-01-15 10:30:00"
dayjs(date).format('YYYY-MM-DD'); // e.g. "2024-01-15"
```

### 取得 timestamp

```typescript
// 取得毫秒時間戳
dayjs(date).valueOf();  // e.g. 1705312200000

// 取得秒時間戳
dayjs(date).unix();     // e.g. 1705312200
```

### timestamp 轉 Date

```typescript
// 毫秒時間戳轉 Date
dayjs(1705312200000).toDate();

// 秒時間戳轉 Date
dayjs.unix(1705312200).toDate();
```

## URL 參數序列化

日期範圍存入 URL 時，使用 JSON 格式搭配 timestamp：

```typescript
import {jsonDecode} from '@bitstack/js-utils/string';
import dayjs from 'dayjs';

// 序列化：Date[] → URL 字串
const toUrl = (dates: Date[]): string => {
    return JSON.stringify([
        dayjs(dates[0]).valueOf(),
        dayjs(dates[1]).valueOf()
    ]);
};
// 結果: "[1705312200000,1705398600000]"

// 反序列化：URL 字串 → Date[]
const fromUrl = (str: string): Date[] | null => {
    const timestamps = jsonDecode<number[]>(str);
    if (!timestamps || timestamps.length !== 2) return null;
    const [start, end] = timestamps;
    return [dayjs(start).toDate(), dayjs(end).toDate()];
};
```

### 為什麼用 JSON 而非逗號分隔

```typescript
// ❌ 不穩定：逗號分隔
const str = `${date1.getTime()},${date2.getTime()}`;
const [start, end] = str.split(',').map(Number);

// ✅ 穩定：JSON 格式
const str = JSON.stringify([dayjs(date1).valueOf(), dayjs(date2).valueOf()]);
const timestamps = jsonDecode<number[]>(str);
```

- JSON 格式標準化，解析可靠
- `jsonDecode` 內建錯誤處理，回傳 `null`，無需 try-catch

## 完整範例

```typescript
private urlSerializer = {
    toUrl: (form: FormValues): UrlQueryParams => ({
        useTime: form.useTime
            ? JSON.stringify([dayjs(form.useTime[0]).valueOf(), dayjs(form.useTime[1]).valueOf()])
            : undefined,
    }),

    fromUrl: (params: UrlQueryParams): Partial<FormValues> => ({
        ...(params.useTime && {useTime: this.parseDateRange(params.useTime)}),
    }),
};

private parseDateRange(str?: string): Date[] | null {
    if (!str) return null;
    const timestamps = jsonDecode<number[]>(str);
    if (!timestamps || timestamps.length !== 2) return null;
    const [start, end] = timestamps;
    return start && end ? [dayjs(start).toDate(), dayjs(end).toDate()] : null;
}
```

## 避免的做法

```typescript
// ❌ 不要混用 date-fns 和 dayjs
import {format} from 'date-fns';
import dayjs from 'dayjs';

// ❌ 不要直接用 Date 方法
new Date(timestamp);
date.getTime();

// ✅ 統一使用 dayjs
dayjs(timestamp).toDate();
dayjs(date).valueOf();
```