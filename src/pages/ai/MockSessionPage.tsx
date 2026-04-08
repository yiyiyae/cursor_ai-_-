import { Card, Space, Typography } from 'antd'
import { useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'

export function MockSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>()

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader title="模拟面试会话" subtitle="下一迭代：聊天式问答 + 实时反馈 + 会话总结。" />
      <Card>
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          sessionId：<b>{sessionId}</b>（占位页）
        </Typography.Paragraph>
      </Card>
    </Space>
  )
}

