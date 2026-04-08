import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, DatePicker, Form, Input, Select, Space, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { createApplication } from '../../features/applications/applications.api'
import { applicationStatusLabel, type ApplicationStatus } from '../../features/applications/types'
import { listFiles } from '../../features/files/files.api'

export function ApplicationCreatePage() {
  const nav = useNavigate()
  const qc = useQueryClient()

  const filesQ = useQuery({ queryKey: ['files'], queryFn: listFiles })
  const fileOptions =
    filesQ.data?.map((f) => ({ label: `${f.name} (${f.type})`, value: f.id })) ?? []

  const mut = useMutation({
    mutationFn: createApplication,
    onSuccess: async (rec) => {
      await qc.invalidateQueries({ queryKey: ['applications'] })
      message.success('已创建投递')
      nav(`/applications/${rec.id}`)
    },
    onError: (e) => message.error(String(e)),
  })

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="新建投递"
        subtitle="先把公司/岗位建起来，后续再补充 JD、简历版本与面试记录。"
        right={<Button onClick={() => nav('/applications')}>返回列表</Button>}
      />

      <Card>
        <Form
          layout="vertical"
          onFinish={async (v) => {
            await mut.mutateAsync({
              company: String(v.company).trim(),
              position: String(v.position).trim(),
              source: v.source?.trim() || undefined,
              status: (v.status as ApplicationStatus) ?? 'draft',
              appliedAt: v.appliedAt ? v.appliedAt.toISOString() : undefined,
              jdFileId: v.jdFileId || undefined,
              resumeFileId: v.resumeFileId || undefined,
              notes: v.notes?.trim() || undefined,
            })
          }}
          initialValues={{ status: 'draft' }}
        >
          <Form.Item label="公司" name="company" rules={[{ required: true, message: '请输入公司' }]}>
            <Input placeholder="例如：字节跳动" />
          </Form.Item>
          <Form.Item label="岗位" name="position" rules={[{ required: true, message: '请输入岗位' }]}>
            <Input placeholder="例如：后端开发实习生" />
          </Form.Item>

          <Form.Item label="投递渠道（可选）" name="source">
            <Input placeholder="官网 / 内推 / Boss / 牛客..." />
          </Form.Item>
          <Form.Item label="投递时间（可选）" name="appliedAt">
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="状态" name="status">
            <Select
              options={Object.entries(applicationStatusLabel).map(([value, label]) => ({
                value,
                label,
              }))}
            />
          </Form.Item>

          <Form.Item label="关联 JD 文件（可选）" name="jdFileId">
            <Select allowClear options={fileOptions} placeholder="从文件库选择" />
          </Form.Item>
          <Form.Item label="关联简历文件（可选）" name="resumeFileId">
            <Select allowClear options={fileOptions} placeholder="从文件库选择" />
          </Form.Item>

          <Form.Item label="备注（可选）" name="notes">
            <Input.TextArea rows={4} placeholder="跟进点、内推人、注意事项等" />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={mut.isPending}>
            创建
          </Button>
        </Form>
      </Card>
    </Space>
  )
}

