import { Card, Space, Typography } from 'antd'
import { PageHeader } from '../../components/PageHeader'

export function JDAnalysisPage() {
  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="JD / 产品分析"
        subtitle="下一迭代：对 JD 与目标产品进行结构化拆解，并生成高频面试题库。"
      />
      <Card>
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          建议实现形态：输入 JD（或选择 JD 文件）+ 产品链接/你的产品理解 → 输出：核心职责、能力模型、产品洞察、题库与追问。
        </Typography.Paragraph>
      </Card>
    </Space>
  )
}

