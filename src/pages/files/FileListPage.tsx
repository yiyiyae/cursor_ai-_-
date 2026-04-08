import { useMemo, useState } from 'react'
import {
  Button,
  Card,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Upload,
  message,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { UploadOutlined } from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../../components/PageHeader'
import { createFileRecord, listFiles } from '../../features/files/files.api'
import type { FileRecord, FileType } from '../../features/files/types'
import { fmt } from '../../lib/time'
import { useNavigate } from 'react-router-dom'

const fileTypeOptions: { label: string; value: FileType }[] = [
  { label: '简历', value: 'resume' },
  { label: 'JD', value: 'jd' },
  { label: '项目资料', value: 'project' },
  { label: '面经', value: 'interview_experience' },
  { label: '其他', value: 'other' },
]

export function FileListPage() {
  const nav = useNavigate()
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<FileType>('other')
  const [relatedCompany, setRelatedCompany] = useState<string>()
  const [relatedPosition, setRelatedPosition] = useState<string>()
  const [tagInput, setTagInput] = useState<string>('')
  const tags = useMemo(
    () =>
      tagInput
        .split(/[,\s]+/g)
        .map((s) => s.trim())
        .filter(Boolean),
    [tagInput],
  )

  const filesQ = useQuery({ queryKey: ['files'], queryFn: listFiles })

  const createMut = useMutation({
    mutationFn: createFileRecord,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['files'] })
      message.success('上传成功（已保存到本机浏览器）')
    },
    onError: (e) => message.error(String(e)),
  })

  const cols: ColumnsType<FileRecord> = [
    {
      title: '名称',
      dataIndex: 'name',
      render: (v, r) => (
        <a
          onClick={() => {
            nav(`/files/${r.id}`)
          }}
        >
          {v}
        </a>
      ),
    },
    { title: '类型', dataIndex: 'type', render: (v) => <Tag>{v}</Tag> },
    { title: '公司', dataIndex: 'relatedCompany', render: (v) => v || '-' },
    { title: '岗位', dataIndex: 'relatedPosition', render: (v) => v || '-' },
    { title: '大小', dataIndex: 'size', render: (v) => `${Math.round(v / 1024)} KB` },
    { title: '更新时间', dataIndex: 'updatedAt', render: (v) => fmt(v) },
  ]

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="文件库"
        subtitle="上传并管理：简历、JD、项目材料、面经等。MVP 版支持存储任意文件；文本解析（用于 AI）优先支持 .txt/.md。"
        right={
          <Button type="primary" icon={<UploadOutlined />} onClick={() => setOpen(true)}>
            上传文件
          </Button>
        }
      />

      <Card>
        <Table
          rowKey="id"
          columns={cols}
          dataSource={filesQ.data ?? []}
          loading={filesQ.isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Drawer
        title="上传文件"
        open={open}
        onClose={() => setOpen(false)}
        width={520}
        destroyOnClose
      >
        <Form layout="vertical">
          <Form.Item label="类型">
            <Select options={fileTypeOptions} value={type} onChange={(v) => setType(v)} />
          </Form.Item>
          <Form.Item label="关联公司（可选）">
            <Input value={relatedCompany} onChange={(e) => setRelatedCompany(e.target.value)} />
          </Form.Item>
          <Form.Item label="关联岗位（可选）">
            <Input value={relatedPosition} onChange={(e) => setRelatedPosition(e.target.value)} />
          </Form.Item>
          <Form.Item label="标签（可选，用空格或逗号分隔）">
            <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} />
          </Form.Item>
          <Form.Item label="选择文件">
            <Upload
              multiple={false}
              showUploadList={false}
              beforeUpload={async (file) => {
                await createMut.mutateAsync({
                  file,
                  type,
                  tags,
                  relatedCompany: relatedCompany?.trim() || undefined,
                  relatedPosition: relatedPosition?.trim() || undefined,
                })
                return false
              }}
            >
              <Button loading={createMut.isPending} icon={<UploadOutlined />}>
                选择文件并保存到本机
              </Button>
            </Upload>
          </Form.Item>
        </Form>
      </Drawer>
    </Space>
  )
}

