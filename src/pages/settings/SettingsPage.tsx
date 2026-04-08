import { Card, Space, Typography } from 'antd'
import { PageHeader } from '../../components/PageHeader'

export function SettingsPage() {
  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="设置"
        subtitle="下一迭代：接入大模型密钥、导入导出、字段字典（状态/渠道/标签）等。"
      />
      <Card>
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          当前版本默认把数据保存在本机浏览器 IndexedDB 中。后续如果要跨设备同步，可以加后端 + 登录，再把存储切到服务器。
        </Typography.Paragraph>
      </Card>
    </Space>
  )
}

