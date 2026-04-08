import { stores, listKeys } from '../../lib/storage'
import { newId } from '../../lib/id'
import { nowIso } from '../../lib/time'
import type { FileRecord, FileType } from './types'

const KEY_PREFIX = 'file:'

export async function createFileRecord(params: {
  file: File
  type: FileType
  tags?: string[]
  relatedCompany?: string
  relatedPosition?: string
}): Promise<FileRecord> {
  const id = newId('file')
  const blobKey = `blob:${id}`
  const ts = nowIso()

  const rec: FileRecord = {
    id,
    name: params.file.name,
    type: params.type,
    mime: params.file.type || 'application/octet-stream',
    size: params.file.size,
    createdAt: ts,
    updatedAt: ts,
    tags: params.tags ?? [],
    relatedCompany: params.relatedCompany,
    relatedPosition: params.relatedPosition,
    blobKey,
  }

  await stores.blobs.setItem(blobKey, params.file)
  await stores.data.setItem(`${KEY_PREFIX}${id}`, rec)
  return rec
}

export async function listFiles(): Promise<FileRecord[]> {
  const keys = await listKeys('data')
  const fileKeys = keys.filter((k) => k.startsWith(KEY_PREFIX))
  const items = await Promise.all(fileKeys.map((k) => stores.data.getItem<FileRecord>(k)))
  return items
    .filter((x): x is FileRecord => Boolean(x))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

export async function getFile(fileId: string): Promise<FileRecord | null> {
  return (await stores.data.getItem<FileRecord>(`${KEY_PREFIX}${fileId}`)) ?? null
}

export async function getFileBlob(file: FileRecord): Promise<Blob | null> {
  const blob = await stores.blobs.getItem<Blob>(file.blobKey)
  return blob ?? null
}

export async function deleteFile(fileId: string): Promise<void> {
  const rec = await getFile(fileId)
  if (rec) {
    await stores.blobs.removeItem(rec.blobKey)
  }
  await stores.data.removeItem(`${KEY_PREFIX}${fileId}`)
}

