import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, Descriptions, Space, Tag, Typography, message } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { deleteFile, getFile, getFileBlob } from '../../features/files/files.api'
import { fmt } from '../../lib/time'

export function FileDetailPage() {
  const { fileId } = useParams<{ fileId: string }>()
  const nav = useNavigate()
  const qc = useQueryClient()

  const fileQ = useQuery({
    queryKey: ['file', fileId],
    queryFn: async () => (fileId ? await getFile(fileId) : null),
    enabled: Boolean(fileId),
  })

  const delMut = useMutation({
    mutationFn: async () => {
      if (!fileId) throw new Error('缺少 fileId')
      await deleteFile(fileId)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['files'] })
      message.success('已删除')
      nav('/files')
    },
    onError: (e) => message.error(String(e)),
  })

  const rec = fileQ.data

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="文件详情"
        subtitle="你可以在这里下载或删除文件。"
        right={
          <Space>
            <Button onClick={() => nav('/files')}>返回文件库</Button>
            <Button
              onClick={async () => {
                if (!rec) return
                const blob = await getFileBlob(rec)
                if (!blob) return message.error('文件内容丢失')
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = rec.name
                a.click()
                URL.revokeObjectURL(url)
              }}
            >
              下载
            </Button>
            <Button danger loading={delMut.isPending} onClick={() => delMut.mutate()}>
              删除
            </Button>
          </Space>
        }
      />

      <Card loading={fileQ.isLoading}>
        {rec ? (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="名称">{rec.name}</Descriptions.Item>
              <Descriptions.Item label="类型">
                <Tag>{rec.type}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="MIME">{rec.mime}</Descriptions.Item>
              <Descriptions.Item label="大小">{Math.round(rec.size / 1024)} KB</Descriptions.Item>
              <Descriptions.Item label="关联公司">{rec.relatedCompany || '-'}</Descriptions.Item>
              <Descriptions.Item label="关联岗位">{rec.relatedPosition || '-'}</Descriptions.Item>
              <Descriptions.Item label="标签">
                {rec.tags.length ? rec.tags.map((t) => <Tag key={t}>{t}</Tag>) : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">{fmt(rec.createdAt)}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{fmt(rec.updatedAt)}</Descriptions.Item>
            </Descriptions>
            <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
              提示：MVP 版的“简历-JD 匹配”对文件解析优先支持 <b>.txt/.md</b>；PDF/DOCX 后续可接入解析库。
            </Typography.Paragraph>
          </>
        ) : (
          <Typography.Text type="secondary">文件不存在或已删除。</Typography.Text>
        )}
      </Card>
    </Space>
  )
}

