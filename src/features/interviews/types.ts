export type InterviewRound = 'oa' | 'interview_1' | 'interview_2' | 'interview_3' | 'hr' | 'mock'

export type InterviewRecord = {
  id: string
  applicationId: string
  round: InterviewRound
  scheduledAt?: string
  mode?: 'online' | 'offline'
  result?: 'pending' | 'pass' | 'fail'
  failReason?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export const interviewRoundLabel: Record<InterviewRound, string> = {
  oa: '笔试/测评',
  interview_1: '一面',
  interview_2: '二面',
  interview_3: '三面',
  hr: 'HR 面',
  mock: '模拟面试',
}

