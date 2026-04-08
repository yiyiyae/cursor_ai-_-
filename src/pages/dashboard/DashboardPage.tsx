import { Card, Col, Row, Statistic, Typography, Space, Button } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { listApplications } from '../../features/applications/applications.api'
import { listFiles } from '../../features/files/files.api'
import { listInterviews } from '../../features/interviews/interviews.api'
import { PageHeader } from '../../components/PageHeader'
import { useNavigate } from 'react-router-dom'

export function DashboardPage() {
  const nav = useNavigate()
  const appsQ = useQuery({ queryKey: ['applications'], queryFn: listApplications })
  const filesQ = useQuery({ queryKey: ['files'], queryFn: listFiles })
  const interviewsQ = useQuery({ queryKey: ['interviews'], queryFn: () => listInterviews() })

  const apps = appsQ.data ?? []
  const files = filesQ.data ?? []
  const interviews = interviewsQ.data ?? []

  const inProgress = apps.filter((a) => !['offer', 'rejected'].includes(a.status)).length
  const offered = apps.filter((a) => a.status === 'offer').length
  const rejected = apps.filter((a) => a.status === 'rejected').length

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="总览"
        subtitle="你的一站式实习流程管理台（数据默认保存在本机浏览器）。"
        right={
          <Space>
            <Button onClick={() => nav('/ai/match')}>简历-JD 匹配</Button>
            <Button type="primary" onClick={() => nav('/applications/new')}>
              新建投递
            </Button>
          </Space>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="投递总数" value={apps.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="进行中" value={inProgress} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Offer" value={offered} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="拒绝" value={rejected} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="文件库">
            <Typography.Paragraph style={{ marginBottom: 0 }}>
              当前已存文件：<b>{files.length}</b> 个（简历/JD/项目/面经等）。
            </Typography.Paragraph>
            <div style={{ marginTop: 12 }}>
              <Button onClick={() => nav('/files')}>进入文件库</Button>
            </div>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="面试安排">
            <Typography.Paragraph style={{ marginBottom: 0 }}>
              当前已记录面试：<b>{interviews.length}</b> 条。
            </Typography.Paragraph>
            <div style={{ marginTop: 12 }}>
              <Button onClick={() => nav('/interviews')}>查看面试</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </Space>
  )
}

