import { stores, listKeys } from '../../lib/storage'
import { newId } from '../../lib/id'
import { nowIso } from '../../lib/time'
import type { InterviewRecord, InterviewRound } from './types'

const KEY_PREFIX = 'interview:'

export async function createInterview(input: {
  applicationId: string
  round: InterviewRound
  scheduledAt?: string
  mode?: 'online' | 'offline'
  notes?: string
}): Promise<InterviewRecord> {
  const id = newId('interview')
  const ts = nowIso()
  const rec: InterviewRecord = {
    id,
    applicationId: input.applicationId,
    round: input.round,
    scheduledAt: input.scheduledAt,
    mode: input.mode,
    result: 'pending',
    notes: input.notes,
    createdAt: ts,
    updatedAt: ts,
  }
  await stores.data.setItem(`${KEY_PREFIX}${id}`, rec)
  return rec
}

export async function listInterviews(params?: { applicationId?: string }): Promise<InterviewRecord[]> {
  const keys = await listKeys('data')
  const iKeys = keys.filter((k) => k.startsWith(KEY_PREFIX))
  const items = await Promise.all(iKeys.map((k) => stores.data.getItem<InterviewRecord>(k)))
  const all = items.filter((x): x is InterviewRecord => Boolean(x))
  const filtered = params?.applicationId ? all.filter((x) => x.applicationId === params.applicationId) : all
  return filtered.sort((a, b) => ((a.scheduledAt ?? a.updatedAt) < (b.scheduledAt ?? b.updatedAt) ? 1 : -1))
}

export async function getInterview(interviewId: string): Promise<InterviewRecord | null> {
  return (await stores.data.getItem<InterviewRecord>(`${KEY_PREFIX}${interviewId}`)) ?? null
}

export async function updateInterview(
  interviewId: string,
  patch: Partial<Omit<InterviewRecord, 'id' | 'applicationId' | 'createdAt'>>,
): Promise<InterviewRecord> {
  const cur = await getInterview(interviewId)
  if (!cur) throw new Error('面试记录不存在')
  const next: InterviewRecord = { ...cur, ...patch, updatedAt: nowIso() }
  await stores.data.setItem(`${KEY_PREFIX}${interviewId}`, next)
  return next
}

