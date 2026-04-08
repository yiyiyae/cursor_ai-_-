import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../App'
import { DashboardPage } from '../pages/dashboard/DashboardPage'
import { FileListPage } from '../pages/files/FileListPage'
import { FileDetailPage } from '../pages/files/FileDetailPage'
import { ApplicationListPage } from '../pages/applications/ApplicationListPage'
import { ApplicationBoardPage } from '../pages/applications/ApplicationBoardPage'
import { ApplicationCreatePage } from '../pages/applications/ApplicationCreatePage'
import { ApplicationDetailPage } from '../pages/applications/ApplicationDetailPage'
import { InterviewListPage } from '../pages/interviews/InterviewListPage'
import { InterviewCreatePage } from '../pages/interviews/InterviewCreatePage'
import { InterviewDetailPage } from '../pages/interviews/InterviewDetailPage'
import { MatchPage } from '../pages/ai/MatchPage'
import { ResumeRewritePage } from '../pages/ai/ResumeRewritePage'
import { JDAnalysisPage } from '../pages/ai/JDAnalysisPage'
import { MockLobbyPage } from '../pages/ai/MockLobbyPage'
import { MockSessionPage } from '../pages/ai/MockSessionPage'
import { InsightsPage } from '../pages/insights/InsightsPage'
import { SettingsPage } from '../pages/settings/SettingsPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'files', element: <FileListPage /> },
      { path: 'files/:fileId', element: <FileDetailPage /> },
      { path: 'applications', element: <ApplicationListPage /> },
      { path: 'applications/board', element: <ApplicationBoardPage /> },
      { path: 'applications/new', element: <ApplicationCreatePage /> },
      { path: 'applications/:appId', element: <ApplicationDetailPage /> },
      { path: 'interviews', element: <InterviewListPage /> },
      { path: 'interviews/new', element: <InterviewCreatePage /> },
      { path: 'interviews/:interviewId', element: <InterviewDetailPage /> },
      { path: 'ai/match', element: <MatchPage /> },
      { path: 'ai/resume-rewrite', element: <ResumeRewritePage /> },
      { path: 'ai/jd-analysis', element: <JDAnalysisPage /> },
      { path: 'ai/mock', element: <MockLobbyPage /> },
      { path: 'ai/mock/:sessionId', element: <MockSessionPage /> },
      { path: 'insights', element: <InsightsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

