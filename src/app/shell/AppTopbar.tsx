import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Input, Layout, Space, Typography, Dropdown } from 'antd'
import { useNavigate } from 'react-router-dom'

const { Header } = Layout

export function AppTopbar() {
  const nav = useNavigate()

  return (
    <Header
      style={{
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '0 16px',
      }}
    >
      <Space size={12} style={{ minWidth: 420 }}>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="全局搜索（公司/岗位/文件名）"
          disabled
        />
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          （搜索功能稍后接入）
        </Typography.Text>
      </Space>

      <Dropdown
        menu={{
          items: [
            { key: 'new-app', label: '新建投递' },
            { key: 'new-interview', label: '新建面试' },
            { key: 'upload', label: '上传文件' },
          ],
          onClick: ({ key }) => {
            if (key === 'new-app') nav('/applications/new')
            if (key === 'new-interview') nav('/interviews/new')
            if (key === 'upload') nav('/files')
          },
        }}
      >
        <Button type="primary" icon={<PlusOutlined />}>
          新建
        </Button>
      </Dropdown>
    </Header>
  )
}

