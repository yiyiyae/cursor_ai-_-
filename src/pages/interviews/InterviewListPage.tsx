import { useQuery } from '@tanstack/react-query'
import { Button, Card, Space, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { listInterviews } from '../../features/interviews/interviews.api'
import type { InterviewRecord, InterviewRound } from '../../features/interviews/types'
import { interviewRoundLabel } from '../../features/interviews/types'
import { fmt } from '../../lib/time'
import { listApplications } from '../../features/applications/applications.api'

export function InterviewListPage() {
  const nav = useNavigate()
  const interviewsQ = useQuery({ queryKey: ['interviews'], queryFn: () => listInterviews() })
  const appsQ = useQuery({ queryKey: ['applications'], queryFn: listApplications })

  const appMap = new Map((appsQ.data ?? []).map((a) => [a.id, a]))

  const cols: ColumnsType<InterviewRecord> = [
    {
      title: '公司',
      render: (_, r) => appMap.get(r.applicationId)?.company ?? '-',
    },
    {
      title: '岗位',
      render: (_, r) => appMap.get(r.applicationId)?.position ?? '-',
    },
    { title: '轮次', dataIndex: 'round', render: (v: InterviewRound) => <Tag>{interviewRoundLabel[v]}</Tag> },
    { title: '时间', dataIndex: 'scheduledAt', render: (v) => (v ? fmt(v) : '-') },
    { title: '形式', dataIndex: 'mode', render: (v) => (v ? (v === 'online' ? '线上' : '线下') : '-') },
    {
      title: '结果',
      dataIndex: 'result',
      render: (v) => (v === 'pass' ? <Tag color="green">通过</Tag> : v === 'fail' ? <Tag color="red">拒绝</Tag> : <Tag>待定</Tag>),
    },
    {
      title: '操作',
      render: (_, r) => <a onClick={() => nav(`/interviews/${r.id}`)}>详情</a>,
    },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="面试列表"
        subtitle="按时间查看所有面试/笔试/模拟面试记录。"
        right={
          <Button type="primary" onClick={() => nav('/interviews/new')}>
            新建面试
          </Button>
        }
      />
      <Card>
        <Table
          rowKey="id"
          columns={cols}
          dataSource={interviewsQ.data ?? []}
          loading={interviewsQ.isLoading || appsQ.isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </Space>
  )
}

