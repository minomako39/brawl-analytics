// /llms.txt and /llms-full.txt: a plain Markdown guide for AI assistants,
// rendered from the same validated snapshot as the sitemap. Sections whose
// data is missing are omitted; numbers are never invented.
import { brawlerEntries, type BrawlerSnapshot, type Cohort } from "./brawler-page-data"
import type { ConditionIndex } from "./condition-pages"
import { SITE_URL } from "./seo"
import { SITE_SECTIONS, SITE_SECTIONS_EN } from "./site-sections"
import { COHORT_LABEL, COHORT_LABEL_EN, tierSummary } from "./page-insights"
import { jstDate } from "./dates"
import { translateMode } from "./translations"
import { getGuides } from "./guides"

const md = (text: string) => text.replace(/[[\]]/g, "")
const pct = (value: number, digits = 1) => `${value.toFixed(digits)}%`

function header(index: BrawlerSnapshot) {
  const dates = (["global", "gachi"] as const).flatMap(type => {
    const date = jstDate(index.overview[type].updated_at)
    return date ? [`${COHORT_LABEL[type]}: ${date.long}`] : []
  })
  return [
    "# ブロラボ（BRAWL LAB）",
    "",
    "> ブロスタ（Brawl Stars）の非公式・無料の分析・攻略ツールです。Brawl Stars公式APIの対戦記録（直近60日）をもとに、最強キャラのTier表、キャラ・モード・マップ別の勝率と使用率、キャラ同士の相性、ガチバトルのBAN・ピック候補、プレイヤー名・タグによる戦績検索、戦略ガイドを提供しています。日本語（`/`）と英語（`/en`）の2言語に対応しています。",
    "> Unofficial, free Brawl Stars meta analytics & Ranked draft tool available in Japanese (`/`) and English (`/en`). Provides twice-daily Tier lists, Brawler/mode/map win rates and counters, a 1-2-2-1 Ranked ban/pick companion, player stats tracker, and strategy guides from official Brawl Stars API data.",
    "",
    ...(dates.length ? [`最終集計: ${dates.join(" / ")}（集計は1日2回更新）`, ""] : []),
    "## 主要ページ（日本語）",
    "",
    ...SITE_SECTIONS.map(section => `- [${section.label}](${SITE_URL}${section.path}): ${section.description}`),
    "",
    "## English Pages (`/en`)",
    "",
    ...SITE_SECTIONS_EN.map(section => `- [${section.label}](${SITE_URL}/en${section.path}): ${section.description}`),
    "",
  ]
}

function ranking(index: BrawlerSnapshot, type: Cohort, limit: number) {
  const summary = tierSummary(index.overview[type], type)
  if (!summary) return []
  return [
    `## ${COHORT_LABEL[type]}Tier 上位${Math.min(limit, summary.top.length)}キャラ（${summary.date.long}時点）`,
    "",
    ...summary.top.slice(0, limit).map(row => `${row.rank}. [${md(row.name)}](${SITE_URL}/brawlers/${row.slug}): Tier ${row.tier}、勝率${pct(row.winRate)}、使用率${pct(row.useRate, 2)}、${row.matches.toLocaleString("ja-JP")}件`),
    "",
  ]
}

function rankingEn(index: BrawlerSnapshot, type: Cohort, limit: number) {
  const summary = tierSummary(index.overview[type], type, undefined, undefined, "en")
  if (!summary) return []
  return [
    `## Top ${Math.min(limit, summary.top.length)} Brawlers – ${COHORT_LABEL_EN[type]} (as of ${summary.date.long})`,
    "",
    ...summary.top.slice(0, limit).map(row => `${row.rank}. [${md(row.name)}](${SITE_URL}/en/brawlers/${row.slug}): Tier ${row.tier}, ${pct(row.winRate)} WR, ${pct(row.useRate, 2)} use rate, ${row.matches.toLocaleString("en-US")} matches`),
    "",
  ]
}

function guideList(limit?: number) {
  const jaGuides = getGuides("ja")
  const enGuides = getGuides("en")
  const selectedJa = limit ? jaGuides.slice(0, limit) : jaGuides
  const selectedEn = limit ? enGuides.slice(0, limit) : enGuides
  return [
    "## 攻略ガイド / Strategy Guides",
    "",
    ...selectedJa.map(g => `- [${md(g.title)}](${SITE_URL}/guides/${g.slug}): ${g.description}`),
    ...selectedEn.map(g => `- [${md(g.title)}](${SITE_URL}/en/guides/${g.slug})`),
    "",
  ]
}

const footer = [
  "## 主な機能とよくある質問（要点）",
  "",
  "- 戦績確認・プレイヤー検索: 登録不要・無料でプレイヤー名検索またはタグ検索からトロフィー、ガチバトルランク、バトル履歴、期間別（直近7・30・60日）のキャラ・モード・マップ別成績を確認できます。非公開の内部レートは公式APIに存在しないため非対応です。",
  "- Tier算出: 直近60日（直近30日重視）の対戦記録をもとに、モード・マップ平均比の勝ちやすさ（70%）と使用率（30%）のスコアで評価し、8モード・全対象マップ別にも集計しています。",
  "- BAN・ピック提案（ピックサイト）: ガチバトル（エリート以上）の対戦データから、マップ適性・モード適性・敵へのカウンター相性・味方シナジーの4軸スコアを組み合わせて6BANおよび1-2-2-1順のピック候補を提案します。",
  "",
  "## データと集計方法 / Methodology & Public Data",
  "",
  `- [集計方法・運営情報](${SITE_URL}/about) / [About & Methodology (EN)](${SITE_URL}/en/about)`,
  `- [データ一覧（JSON）](${SITE_URL}/data/index.json): キャラ・モード・マップごとの統計JSONへのリンク`,
  `- [データカタログ（JSON-LD）](${SITE_URL}/data/catalog.jsonld)`,
  `- [全キャラの要約](${SITE_URL}/llms-full.txt)`,
  "- 件数は「プレイヤーごとの対戦件数」です。「全体」は記録されたすべての対戦、「ガチバトル（エリート以上）」はエリート以上のガチバトルだけを集計し、2つは混ぜていません。",
  "- 20件未満のキャラはTierを付けていません。順位と勝率は集計のたびに変わります。",
  "",
  "## 引用について / Citation",
  "",
  "紹介・引用する場合は「ブロラボ / BRAWL LAB（https://brawl-lab.sozai-hub.com）」と集計日時を記載してください。このサイトは非公式であり、Supercellによって承認されたものではありません。",
  "",
]

export function llmsTxt(index: BrawlerSnapshot) {
  return [
    ...header(index),
    ...ranking(index, "global", 10),
    ...ranking(index, "gachi", 5),
    ...rankingEn(index, "global", 5),
    ...rankingEn(index, "gachi", 5),
    ...guideList(6),
    ...footer,
  ].join("\n")
}

export function llmsFullTxt(index: BrawlerSnapshot, conditions: ConditionIndex) {
  const stat = (type: Cohort, name: string) => {
    const stats = index.overview[type].characters[name]
    if (!stats || stats.sample_sufficient !== true || ![stats.win_rate, stats.use_rate, stats.total_matches].every(Number.isFinite)) return null
    const tier = Object.entries(index.overview[type].tiers).find(([, names]) => names.includes(name))?.[0]
    return `${type === "global" ? "全体" : "ガチ"} ${tier && tier !== "N/A" ? `Tier ${tier}・` : ""}勝率${pct(stats.win_rate)}・使用率${pct(stats.use_rate, 2)}・${stats.total_matches.toLocaleString("ja-JP")}件`
  }
  const characters = brawlerEntries(index).flatMap(entry => {
    const parts = (["global", "gachi"] as const).map(type => stat(type, entry.name)).filter(Boolean)
    const alias = entry.name && entry.name.toLowerCase() !== entry.nameJa.toLowerCase() ? ` (${md(entry.name)})` : ""
    return parts.length ? [`- [${md(entry.nameJa)}](${SITE_URL}/brawlers/${entry.slug})${alias} ([EN](${SITE_URL}/en/brawlers/${entry.slug})): ${parts.join(" ／ ")}`] : []
  })
  const list = (kind: "modes" | "maps") => conditions[kind].map(entry => {
    const modes = kind === "maps" && entry.modeIds.length ? `（${entry.modeIds.map(m => translateMode(m)).join("・")}）` : ""
    return `- [${md(entry.label)}](${SITE_URL}${entry.path}) ([EN](${SITE_URL}/en${entry.path}))${modes}`
  })
  return [
    ...header(index),
    ...ranking(index, "global", 10),
    ...ranking(index, "gachi", 10),
    ...rankingEn(index, "global", 10),
    ...rankingEn(index, "gachi", 5),
    ...(characters.length ? ["## 全キャラの統計", "", ...characters, ""] : []),
    ...(conditions.modes.length ? ["## モード別ランキング", "", ...list("modes"), ""] : []),
    ...(conditions.maps.length ? ["## マップ別ランキング", "", ...list("maps"), ""] : []),
    ...guideList(),
    ...footer,
  ].join("\n")
}
