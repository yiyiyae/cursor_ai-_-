import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import { AppSider } from './app/shell/AppSider'
import { AppTopbar } from './app/shell/AppTopbar'

const { Content } = Layout

export function AppLayout() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppSider />
      <Layout>
        <AppTopbar />
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
