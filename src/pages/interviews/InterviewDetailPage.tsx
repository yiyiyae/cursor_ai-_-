import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, Form, Input, Select, Space, Tag, Typography, message } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { getInterview, updateInterview } from '../../features/interviews/interviews.api'
import { interviewRoundLabel } from '../../features/interviews/types'
import type { InterviewRecord } from '../../features/interviews/types'
import { fmt } from '../../lib/time'

export function InterviewDetailPage() {
  const { interviewId } = useParams<{ interviewId: string }>()
  const nav = useNavigate()
  const qc = useQueryClient()

  const q = useQuery({
    queryKey: ['interview', interviewId],
    queryFn: async () => (interviewId ? await getInterview(interviewId) : null),
    enabled: Boolean(interviewId),
  })

  const mut = useMutation({
    mutationFn: async (patch: Partial<Omit<InterviewRecord, 'id' | 'applicationId' | 'createdAt'>>) => {
      if (!interviewId) throw new Error('缺少 interviewId')
      return await updateInterview(interviewId, patch)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['interviews'] })
      await qc.invalidateQueries({ queryKey: ['interview', interviewId] })
      message.success('已保存')
    },
    onError: (e) => message.error(String(e)),
  })

  const rec = q.data

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="面试详情"
        subtitle="建议把问题、你的回答、面试官反馈、复盘要点都记录在这里。"
        right={
          <Space>
            <Button onClick={() => nav('/interviews')}>返回列表</Button>
            {rec ? (
              <Button onClick={() => nav(`/applications/${rec.applicationId}`)}>打开关联投递</Button>
            ) : null}
          </Space>
        }
      />

      <Card loading={q.isLoading}>
        {rec ? (
          <Space orientation="vertical" style={{ width: '100%' }} size={12}>
            <Typography.Text>
              轮次：<Tag>{interviewRoundLabel[rec.round]}</Tag>　时间：{rec.scheduledAt ? fmt(rec.scheduledAt) : '-'}
            </Typography.Text>

            <Form
              layout="vertical"
              initialValues={rec}
              onFinish={async (v) => {
                await mut.mutateAsync({
                  mode: v.mode || undefined,
                  result: v.result || undefined,
                  failReason: v.failReason?.trim() || undefined,
                  notes: v.notes?.trim() || undefined,
                })
              }}
            >
              <Form.Item label="形式" name="mode">
                <Select
                  allowClear
                  options={[
                    { value: 'online', label: '线上' },
                    { value: 'offline', label: '线下' },
                  ]}
                />
              </Form.Item>
              <Form.Item label="结果" name="result">
                <Select
                  options={[
                    { value: 'pending', label: '待定' },
                    { value: 'pass', label: '通过' },
                    { value: 'fail', label: '拒绝' },
                  ]}
                />
              </Form.Item>
              <Form.Item label="失败原因（可选，仅当拒绝时）" name="failReason">
                <Input placeholder="表达/知识点/项目深挖/案例/其他..." />
              </Form.Item>
              <Form.Item label="记录（问题、回答、反馈、复盘）" name="notes">
                <Input.TextArea rows={10} />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={mut.isPending}>
                保存
              </Button>
            </Form>
          </Space>
        ) : (
          <Typography.Text type="secondary">记录不存在或已删除。</Typography.Text>
        )}
      </Card>
    </Space>
  )
}

