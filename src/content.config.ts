import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 券商介绍：一家券商 = 一个内容文件（src/content/brokers/<拼音>.md）
// 字段对齐《内容规划》§2.1 骨架；必填字段缺失会在构建期报错，防半页废稿上线。
const brokers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brokers' }),
  schema: z.object({
    name: z.string(), // 券商全名（介绍页只写公开事实，费率只谈公开口径）
    title: z.string(), // 页面 <title>
    description: z.string(), // meta description
    order: z.number().default(99), // 总览页排序
    tagline: z.string(), // 一句话定位
    website: z.string().url(), // 官网地址
    app_name: z.string(), // 官方 App 名称
    app_ios: z.string().url(), // iOS 下载链接（App Store）
    app_android: z.string().url(), // Android 官方下载链接（官网下载入口）
    facts: z.array(
      z.object({ label: z.string(), value: z.string() })
    ), // 硬事实卡：成立/上市/分类评级/规模/业务范围
    features: z.array(
      z.object({ heading: z.string(), body: z.string() })
    ), // 特色（规划为三点）
    weakness: z.string(), // 短板一句（只写可核实事实）
    audience: z.array(z.string()), // 适合人群（可含站内链接 HTML）
    practical: z.array(z.string()), // 开户实务（有序列表，可含站内链接 HTML）
    faq: z.array(z.object({ q: z.string(), a: z.string() })), // FAQ（答案可含站内链接 HTML）
  }),
});

export const collections = { brokers };
