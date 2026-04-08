import { stores, listKeys } from '../../lib/storage'
import { newId } from '../../lib/id'
import { nowIso } from '../../lib/time'
import type { AIAnalysisRecord, ResumeJDMatchResult } from './types'
import { getFile, getFileBlob } from '../files/files.api'

const KEY_PREFIX = 'ai:'

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}#+.\s]/gu, ' ')
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
}

function uniq<T>(arr: T[]) {
  return Array.from(new Set(arr))
}

function overlapScore(a: string[], b: string[]) {
  const setA = new Set(a)
  const setB = new Set(b)
  let inter = 0
  for (const x of setA) if (setB.has(x)) inter++
  const union = setA.size + setB.size - inter
  return union === 0 ? 0 : inter / union
}

export async function readTextFromFileId(fileId?: string): Promise<string | null> {
  if (!fileId) return null
  const rec = await getFile(fileId)
  if (!rec) return null
  const blob = await getFileBlob(rec)
  if (!blob) return null
  const name = rec.name.toLowerCase()

  if (name.endsWith('.txt') || name.endsWith('.md') || rec.mime.startsWith('text/')) {
    return await blob.text()
  }
  // MVP：暂不解析 PDF/DOCX；后续可加 pdfjs + docx 解析
  return null
}

export async function runResumeJdMatch(params: {
  applicationId?: string
  resumeText?: string
  jdText?: string
  resumeFileId?: string
  jdFileId?: string
}): Promise<{ analysis: AIAnalysisRecord; result: ResumeJDMatchResult }> {
  const resumeText =
    params.resumeText ?? (await readTextFromFileId(params.resumeFileId)) ?? ''
  const jdText = params.jdText ?? (await readTextFromFileId(params.jdFileId)) ?? ''

  const resumeTokens = uniq(tokenize(resumeText))
  const jdTokens = uniq(tokenize(jdText))

  // 简单启发式：用 Jaccard 相似度做主体，再给“技能关键词覆盖”加权
  const base = overlapScore(resumeTokens, jdTokens)
  const jdTop = jdTokens.slice(0, 60)
  const topCov = overlapScore(resumeTokens, jdTop)

  const overall = Math.round(Math.min(1, base * 0.65 + topCov * 0.35) * 100)
  const skillScore = Math.round(Math.min(1, topCov * 1.15) * 100)
  const experienceScore = Math.round(Math.min(1, base * 1.05) * 100)

  const missing = jdTop.filter((t) => !resumeTokens.includes(t)).slice(0, 12)
  const strengths = jdTop.filter((t) => resumeTokens.includes(t)).slice(0, 8)

  const suggestions: string[] = []
  if (missing.length) {
    suggestions.push(`补充/强化与 JD 相关的关键词：${missing.slice(0, 6).join('、')}（不要硬塞，尽量绑定项目/实习成果）`)
  }
  suggestions.push('把最匹配的项目经历放到更靠前的位置，并用量化指标写清“做了什么/带来什么结果”')
  suggestions.push('每条经历用 STAR（情境-任务-行动-结果）结构化，减少泛泛描述')

  const result: ResumeJDMatchResult = {
    overallScore: overall,
    skillScore,
    experienceScore,
    missingKeywords: missing,
    strengths,
    suggestions,
  }

  const id = newId('ai')
  const ts = nowIso()
  const analysis: AIAnalysisRecord = {
    id,
    type: 'resume_jd_match',
    createdAt: ts,
    updatedAt: ts,
    applicationId: params.applicationId,
    resumeFileId: params.resumeFileId,
    jdFileId: params.jdFileId,
    result,
  }

  await stores.data.setItem(`${KEY_PREFIX}${id}`, analysis)
  return { analysis, result }
}

export async function listAnalyses(params?: { applicationId?: string; type?: string }) {
  const keys = await listKeys('data')
  const aKeys = keys.filter((k) => k.startsWith(KEY_PREFIX))
  const items = await Promise.all(aKeys.map((k) => stores.data.getItem<AIAnalysisRecord>(k)))
  let all = items.filter((x): x is AIAnalysisRecord => Boolean(x))
  if (params?.applicationId) all = all.filter((x) => x.applicationId === params.applicationId)
  if (params?.type) all = all.filter((x) => x.type === params.type)
  return all.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

