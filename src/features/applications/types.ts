export type ApplicationStatus =
  | 'draft'
  | 'applied'
  | 'oa'
  | 'interview_1'
  | 'interview_2'
  | 'interview_3'
  | 'hr'
  | 'offer'
  | 'rejected'

export type ApplicationRecord = {
  id: string
  company: string
  position: string
  source?: string
  appliedAt?: string
  status: ApplicationStatus
  jdFileId?: string
  resumeFileId?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export const applicationStatusLabel: Record<ApplicationStatus, string> = {
  draft: '草稿',
  applied: '已投递',
  oa: '笔试/测评',
  interview_1: '一面',
  interview_2: '二面',
  interview_3: '三面',
  hr: 'HR 面',
  offer: 'Offer',
  rejected: '拒绝',
}

