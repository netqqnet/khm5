import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 券商介绍：一家券商 = 一个内容文件（src/content/brokers/<拼音>.md）
// 字段对齐《内容规划》§2.1 骨架；必填字段缺失会在构建期报错，防半页废稿上线。
const brokers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brokers' }),
  schema: z.object({
    name: z.string(), // 券商全名（介绍页只写公开事实，费率只谈公开口径）
    aliases: z.array(z.string()).default([]), // 搜索别名：俗称（如东财）与拼音首字母（如 hb），总览页搜索用
    title: z.string(), // 页面 <title>
    description: z.string(), // meta description
    order: z.number().default(99), // 总览页排序
    tagline: z.string(), // 一句话定位
    website: z.string().url().optional(), // 官网地址（未证实的域名不填，详情页不渲染官网行）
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
    // —— 模板 v2 新增（纯加法，旧页不填也可构建）——
    history: z.array(
      z.object({
        year: z.string(), // '1995' 或 '2015-01'，只写年份粒度，不编造具体日期
        event: z.string(), // 一句事件：成立/更名/合并/上市/收购，只写可核实史实
        source: z.string().optional(), // 该条出处
        hook: z.boolean().optional(), // true = 总览页沿革钩子取此条
      })
    ).default([]), // 沿革时间线：每家 4–8 条封顶，只收主体级事件
    merger_note: z.string().optional(), // 合并重组专述段：有重大合并史才填，不填则详情页不渲染
    sources: z.array(
      z.object({
        item: z.string(), // 对应事实，如 '2025 年营收'
        source: z.string(), // 出处，如 '中信证券 2025 年年度报告'
        asof: z.string().optional(), // 数据时点，如 '2025-12-31'
      })
    ).default([]), // 结构化数据出处，详情页底部统一渲染
    net_assets: z.number().optional(), // 净资产（亿元），总览页组内排序用
  }),
});

export const collections = { brokers };
