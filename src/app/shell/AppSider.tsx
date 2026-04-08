import { Layout, Menu, Typography } from 'antd'
import type { MenuProps } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import { navItems, type NavItem } from './nav'

const { Sider } = Layout

function flattenToPathMap(items: NavItem[], out: Record<string, string>) {
  for (const it of items) {
    if (it.path) out[it.path] = it.key
    if (it.children) flattenToPathMap(it.children, out)
  }
}

function toMenuItems(items: NavItem[]): MenuProps['items'] {
  return items.map((it) => {
    if (it.children?.length) {
      return { key: it.key, icon: it.icon, label: it.label, children: toMenuItems(it.children) }
    }
    return { key: it.key, icon: it.icon, label: it.label }
  })
}

export function AppSider() {
  const nav = useNavigate()
  const loc = useLocation()

  const pathMap: Record<string, string> = {}
  flattenToPathMap(navItems, pathMap)

  const selectedKey = pathMap[loc.pathname]
  const openKeys = (() => {
    if (selectedKey?.startsWith('ai-')) return ['ai']
    if (selectedKey?.startsWith('applications-')) return ['applications']
    if (selectedKey?.startsWith('interviews-')) return ['interviews']
    return []
  })()

  const byKeyToPath = new Map<string, string>()
  const walk = (items: NavItem[]) => {
    for (const it of items) {
      if (it.path) byKeyToPath.set(it.key, it.path)
      if (it.children) walk(it.children)
    }
  }
  walk(navItems)

  return (
    <Sider width={240} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
      <div style={{ padding: '16px 16px 8px' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          实习管理台
        </Typography.Title>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          本地数据，不上传云端
        </Typography.Text>
      </div>
      <Menu
        mode="inline"
        items={toMenuItems(navItems)}
        selectedKeys={selectedKey ? [selectedKey] : []}
        defaultOpenKeys={openKeys}
        onClick={(e) => {
          const path = byKeyToPath.get(e.key)
          if (path) nav(path)
        }}
      />
    </Sider>
  )
}

