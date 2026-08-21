# Normalized source manuscript template

Write `source-{slug}.md` using this structure. This file is the sole content input passed to `baoyu-xhs-images` after approval.

```markdown
---
title: "{topic}"
slug: "{slug}"
language: zh
audience: "{audience}"
content_status: awaiting-confirmation
evidence_status: reviewed
updated_at: "{ISO-8601}"
---

# 核心结论

用 1-3 句话给出可执行、不过度承诺的结论。

## 为什么值得关注

- 用户痛点
- 正确边界
- 最常见误区

## 可执行框架

用公式、步骤或选择逻辑表达，不把一个数字写成所有人的统一处方。

## 方案 1：{name}

- 食材与重量：
- 估算蛋白质：
- 估算能量：
- 可替换项：
- 注意：

## 方案 2：{name}

重复以上结构。

## 调整方法

- 训练量、体型、食欲或全天摄入变化时怎么调整
- 素食、乳糖不耐、过敏或外食时怎么替换

## 不要误解

- 该框架不等于减脂保证
- 不能替代全天饮食结构与总能量管理
- 数值为估算，以实际食品标签和可食部重量为准

## 发布提示

慢病、孕哺期、未成年人及有特殊营养需求者，请进行个体化咨询。

## 证据摘要

- C01 → 结论与来源
- C02 → 结论与来源
```

Keep search-oriented title variants, final caption, CTA, and hashtags in `post-copy.md`, not in this source manuscript.
