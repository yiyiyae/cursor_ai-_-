import { Card, Space, Typography } from 'antd'
import { PageHeader } from '../../components/PageHeader'

export function ResumeRewritePage() {
  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="简历改写"
        subtitle="下一迭代：接入大模型后，基于匹配建议生成新版简历并提供对比视图。"
      />
      <Card>
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          MVP 先把“匹配评分→建议”做通。改写页已预留路由与页面入口，后续可以在设置页配置模型 Key，
          再实现：一键生成改写版、Diff 对比、保存为新简历版本并回写到投递。
        </Typography.Paragraph>
      </Card>
    </Space>
  )
}

