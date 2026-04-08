import { Button, Card, Space, Typography } from 'antd'
import { PageHeader } from '../../components/PageHeader'

export function MockLobbyPage() {
  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="模拟面试"
        subtitle="下一迭代：选择投递岗位/JD/面经，创建模拟面试会话并多轮问答复盘。"
      />
      <Card>
        <Typography.Paragraph>
          这里将提供：会话创建（选择岗位、轮次、难度、参考资料）→ 进入对话页 → 结束生成总结并回写到投递/面试记录。
        </Typography.Paragraph>
        <Button disabled type="primary">
          创建会话（未实现）
        </Button>
      </Card>
    </Space>
  )
}

