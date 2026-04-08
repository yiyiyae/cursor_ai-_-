import { useQuery } from '@tanstack/react-query'
import { Button, Card, Space, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { listApplications } from '../../features/applications/applications.api'
import type { ApplicationRecord } from '../../features/applications/types'
import { applicationStatusLabel, type ApplicationStatus } from '../../features/applications/types'
import { fmt } from '../../lib/time'

export function ApplicationListPage() {
  const nav = useNavigate()
  const appsQ = useQuery({ queryKey: ['applications'], queryFn: listApplications })

  const cols: ColumnsType<ApplicationRecord> = [
    {
      title: '公司',
      dataIndex: 'company',
      render: (v, r) => <a onClick={() => nav(`/applications/${r.id}`)}>{v}</a>,
    },
    { title: '岗位', dataIndex: 'position' },
    {
      title: '状态',
      dataIndex: 'status',
      render: (v: ApplicationStatus) => <Tag>{applicationStatusLabel[v]}</Tag>,
    },
    { title: '渠道', dataIndex: 'source', render: (v) => v || '-' },
    { title: '投递时间', dataIndex: 'appliedAt', render: (v) => (v ? fmt(v) : '-') },
    { title: '更新时间', dataIndex: 'updatedAt', render: (v) => fmt(v) },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="投递列表"
        subtitle="集中管理所有投递记录。"
        right={
          <Space>
            <Button onClick={() => nav('/applications/board')}>看板视图</Button>
            <Button type="primary" onClick={() => nav('/applications/new')}>
              新建投递
            </Button>
          </Space>
        }
      />

      <Card>
        <Table
          rowKey="id"
          columns={cols}
          dataSource={appsQ.data ?? []}
          loading={appsQ.isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </Space>
  )
}

