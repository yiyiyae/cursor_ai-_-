export type AIAnalysisType = 'resume_jd_match' | 'resume_rewrite' | 'jd_analysis' | 'mock_session'

export type ResumeJDMatchResult = {
  overallScore: number
  skillScore: number
  experienceScore: number
  missingKeywords: string[]
  strengths: string[]
  suggestions: string[]
}

export type AIAnalysisRecord = {
  id: string
  type: AIAnalysisType
  createdAt: string
  updatedAt: string
  applicationId?: string
  resumeFileId?: string
  jdFileId?: string
  result: unknown
}

