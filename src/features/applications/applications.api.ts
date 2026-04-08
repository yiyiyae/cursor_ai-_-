import { stores, listKeys } from '../../lib/storage'
import { newId } from '../../lib/id'
import { nowIso } from '../../lib/time'
import type { ApplicationRecord, ApplicationStatus } from './types'

const KEY_PREFIX = 'app:'

export async function createApplication(input: {
  company: string
  position: string
  source?: string
  appliedAt?: string
  status?: ApplicationStatus
  jdFileId?: string
  resumeFileId?: string
  notes?: string
}): Promise<ApplicationRecord> {
  const id = newId('app')
  const ts = nowIso()
  const rec: ApplicationRecord = {
    id,
    company: input.company,
    position: input.position,
    source: input.source,
    appliedAt: input.appliedAt,
    status: input.status ?? 'draft',
    jdFileId: input.jdFileId,
    resumeFileId: input.resumeFileId,
    notes: input.notes,
    createdAt: ts,
    updatedAt: ts,
  }
  await stores.data.setItem(`${KEY_PREFIX}${id}`, rec)
  return rec
}

export async function listApplications(): Promise<ApplicationRecord[]> {
  const keys = await listKeys('data')
  const appKeys = keys.filter((k) => k.startsWith(KEY_PREFIX))
  const items = await Promise.all(appKeys.map((k) => stores.data.getItem<ApplicationRecord>(k)))
  return items
    .filter((x): x is ApplicationRecord => Boolean(x))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

export async function getApplication(appId: string): Promise<ApplicationRecord | null> {
  return (await stores.data.getItem<ApplicationRecord>(`${KEY_PREFIX}${appId}`)) ?? null
}

export async function updateApplication(
  appId: string,
  patch: Partial<Omit<ApplicationRecord, 'id' | 'createdAt'>>,
): Promise<ApplicationRecord> {
  const cur = await getApplication(appId)
  if (!cur) throw new Error('投递不存在')
  const next: ApplicationRecord = { ...cur, ...patch, updatedAt: nowIso() }
  await stores.data.setItem(`${KEY_PREFIX}${appId}`, next)
  return next
}

export async function deleteApplication(appId: string): Promise<void> {
  await stores.data.removeItem(`${KEY_PREFIX}${appId}`)
}

