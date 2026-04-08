import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, DatePicker, Form, Input, Select, Space, message } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { listApplications } from '../../features/applications/applications.api'
import { createInterview } from '../../features/interviews/interviews.api'
import { interviewRoundLabel, type InterviewRound } from '../../features/interviews/types'

export function InterviewCreatePage() {
  const nav = useNavigate()
  const qc = useQueryClient()
  const [sp] = useSearchParams()
  const defaultAppId = sp.get('appId') ?? undefined

  const appsQ = useQuery({ queryKey: ['applications'], queryFn: listApplications })
  const appOptions =
    appsQ.data?.map((a) => ({ label: `${a.company} - ${a.position}`, value: a.id })) ?? []

  const mut = useMutation({
    mutationFn: createInterview,
    onSuccess: async (rec) => {
      await qc.invalidateQueries({ queryKey: ['interviews'] })
      message.success('已创建面试记录')
      nav(`/interviews/${rec.id}`)
    },
    onError: (e) => message.error(String(e)),
  })

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader title="新建面试" subtitle="记录面试轮次、时间、形式与复盘。" right={<Button onClick={() => nav('/interviews')}>返回</Button>} />
      <Card>
        <Form
          layout="vertical"
          initialValues={{ applicationId: defaultAppId, round: 'interview_1' }}
          onFinish={async (v) => {
            await mut.mutateAsync({
              applicationId: v.applicationId,
              round: v.round as InterviewRound,
              scheduledAt: v.scheduledAt ? v.scheduledAt.toISOString() : undefined,
              mode: v.mode || undefined,
              notes: v.notes?.trim() || undefined,
            })
          }}
        >
          <Form.Item label="关联投递" name="applicationId" rules={[{ required: true, message: '请选择投递' }]}>
            <Select options={appOptions} placeholder="选择公司/岗位" />
          </Form.Item>
          <Form.Item label="轮次" name="round">
            <Select
              options={Object.entries(interviewRoundLabel).map(([value, label]) => ({ value, label }))}
            />
          </Form.Item>
          <Form.Item label="面试时间（可选）" name="scheduledAt">
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="形式（可选）" name="mode">
            <Select
              allowClear
              options={[
                { value: 'online', label: '线上' },
                { value: 'offline', label: '线下' },
              ]}
            />
          </Form.Item>
          <Form.Item label="备注/问题/复盘（可选）" name="notes">
            <Input.TextArea rows={6} placeholder="可以先粗记，后续在详情页补全结构化信息" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={mut.isPending}>
            创建
          </Button>
        </Form>
      </Card>
    </Space>
  )
}

