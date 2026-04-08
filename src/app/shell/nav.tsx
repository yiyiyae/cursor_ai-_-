import {
  AppstoreOutlined,
  FileOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  CalendarOutlined,
  ProfileOutlined,
} from '@ant-design/icons'

export type NavItem = {
  key: string
  label: string
  icon?: React.ReactNode
  path?: string
  children?: NavItem[]
}

export const navItems: NavItem[] = [
  { key: 'dashboard', label: '总览', icon: <AppstoreOutlined />, path: '/dashboard' },
  { key: 'files', label: '文件库', icon: <FileOutlined />, path: '/files' },
  {
    key: 'applications',
    label: '投递中心',
    icon: <ProfileOutlined />,
    children: [
      { key: 'applications-list', label: '投递列表', path: '/applications' },
      { key: 'applications-board', label: '投递看板', path: '/applications/board' },
      { key: 'applications-new', label: '新建投递', path: '/applications/new' },
    ],
  },
  {
    key: 'interviews',
    label: '面试',
    icon: <CalendarOutlined />,
    children: [
      { key: 'interviews-list', label: '面试列表', path: '/interviews' },
      { key: 'interviews-new', label: '新建面试', path: '/interviews/new' },
    ],
  },
  {
    key: 'ai',
    label: 'AI 工作台',
    icon: <ThunderboltOutlined />,
    children: [
      { key: 'ai-match', label: '简历-JD 匹配', path: '/ai/match' },
      { key: 'ai-rewrite', label: '简历改写', path: '/ai/resume-rewrite' },
      { key: 'ai-jd', label: 'JD/产品分析', path: '/ai/jd-analysis' },
      { key: 'ai-mock', label: '模拟面试', path: '/ai/mock' },
    ],
  },
  { key: 'insights', label: '复盘数据', icon: <BarChartOutlined />, path: '/insights' },
  { key: 'settings', label: '设置', icon: <SettingOutlined />, path: '/settings' },
]

