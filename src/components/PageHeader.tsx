import { Space, Typography } from 'antd'

export function PageHeader(props: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
      <Space orientation="vertical" size={0}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {props.title}
        </Typography.Title>
        {props.subtitle ? (
          <Typography.Text type="secondary">{props.subtitle}</Typography.Text>
        ) : null}
      </Space>
      {props.right}
    </div>
  )
}

