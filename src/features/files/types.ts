export type FileType = 'resume' | 'jd' | 'project' | 'interview_experience' | 'other'

export type FileRecord = {
  id: string
  name: string
  type: FileType
  mime: string
  size: number
  createdAt: string
  updatedAt: string
  tags: string[]
  relatedCompany?: string
  relatedPosition?: string
  blobKey: string
}

