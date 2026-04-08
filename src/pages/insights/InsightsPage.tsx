import { Card, Space, Typography } from 'antd'
import { PageHeader } from '../../components/PageHeader'

export function InsightsPage() {
  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader title="复盘数据" subtitle="下一迭代：漏斗转化、阶段耗时、拒因分布、周/月报。" />
      <Card>
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          MVP 可先做：投递总数、进行中、Offer、拒绝；后续再加统计图表与导出功能。
        </Typography.Paragraph>
      </Card>
    </Space>
  )
}

