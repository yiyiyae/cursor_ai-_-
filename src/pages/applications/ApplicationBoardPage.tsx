import { useQuery } from '@tanstack/react-query'
import { Card, Col, Row, Space, Tag, Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { listApplications } from '../../features/applications/applications.api'
import { applicationStatusLabel, type ApplicationStatus } from '../../features/applications/types'

const boardColumns: { status: ApplicationStatus; title: string }[] = [
  { status: 'draft', title: '草稿' },
  { status: 'applied', title: '已投递' },
  { status: 'oa', title: '笔试/测评' },
  { status: 'interview_1', title: '一面' },
  { status: 'interview_2', title: '二面' },
  { status: 'interview_3', title: '三面' },
  { status: 'hr', title: 'HR 面' },
  { status: 'offer', title: 'Offer' },
  { status: 'rejected', title: '拒绝' },
]

export function ApplicationBoardPage() {
  const nav = useNavigate()
  const appsQ = useQuery({ queryKey: ['applications'], queryFn: listApplications })
  const apps = appsQ.data ?? []

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="投递看板"
        subtitle="MVP 版先提供“分列查看”；拖拽改状态可作为下一迭代。点击卡片进入详情。"
      />

      <Row gutter={[12, 12]} wrap={false} style={{ overflowX: 'auto' }}>
        {boardColumns.map((col) => {
          const items = apps.filter((a) => a.status === col.status)
          return (
            <Col key={col.status} flex="0 0 260px">
              <Card
                size="small"
                title={
                  <Space>
                    <span>{col.title}</span>
                    <Tag>{items.length}</Tag>
                  </Space>
                }
                loading={appsQ.isLoading}
                style={{ height: 'calc(100vh - 220px)', overflowY: 'auto' }}
              >
                <Space orientation="vertical" style={{ width: '100%' }}>
                  {items.length ? (
                    items.map((a) => (
                      <Card
                        key={a.id}
                        size="small"
                        hoverable
                        onClick={() => nav(`/applications/${a.id}`)}
                      >
                        <Typography.Text strong>{a.company}</Typography.Text>
                        <div>
                          <Typography.Text type="secondary">{a.position}</Typography.Text>
                        </div>
                        <div style={{ marginTop: 6 }}>
                          <Tag>{applicationStatusLabel[a.status]}</Tag>
                        </div>
                      </Card>
                    ))
                  ) : (
                    <Typography.Text type="secondary">暂无</Typography.Text>
                  )}
                </Space>
              </Card>
            </Col>
          )
        })}
      </Row>
    </Space>
  )
}

