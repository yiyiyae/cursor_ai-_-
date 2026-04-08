import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { getApplication, updateApplication } from '../../features/applications/applications.api'
import {
  applicationStatusLabel,
  type ApplicationRecord,
  type ApplicationStatus,
} from '../../features/applications/types'
import { listFiles } from '../../features/files/files.api'
import { listAnalyses } from '../../features/ai/ai.api'
import type { ResumeJDMatchResult } from '../../features/ai/types'
import { fmt } from '../../lib/time'

export function ApplicationDetailPage() {
  const { appId } = useParams<{ appId: string }>()
  const nav = useNavigate()
  const qc = useQueryClient()

  const appQ = useQuery({
    queryKey: ['application', appId],
    queryFn: async () => (appId ? await getApplication(appId) : null),
    enabled: Boolean(appId),
  })

  const filesQ = useQuery({ queryKey: ['files'], queryFn: listFiles })
  const analysesQ = useQuery({
    queryKey: ['ai', 'match', appId],
    queryFn: async () => (appId ? await listAnalyses({ applicationId: appId, type: 'resume_jd_match' }) : []),
    enabled: Boolean(appId),
  })

  const fileOptions =
    filesQ.data?.map((f) => ({ label: `${f.name} (${f.type})`, value: f.id })) ?? []

  const mut = useMutation({
    mutationFn: async (patch: Partial<Omit<ApplicationRecord, 'id' | 'createdAt'>>) => {
      if (!appId) throw new Error('缺少 appId')
      return await updateApplication(appId, patch)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['applications'] })
      await qc.invalidateQueries({ queryKey: ['application', appId] })
      message.success('已保存')
    },
    onError: (e) => message.error(String(e)),
  })

  const app = appQ.data
  const latestMatch = (analysesQ.data?.[0]?.result as ResumeJDMatchResult | undefined) ?? undefined

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="投递详情"
        subtitle="把 JD、简历、面试与 AI 分析串在一起。"
        right={
          <Space>
            <Button onClick={() => nav('/applications')}>返回列表</Button>
            <Button
              type="primary"
              onClick={() => {
                if (!appId) return
                const qs = new URLSearchParams()
                qs.set('appId', appId)
                if (app?.jdFileId) qs.set('jdFileId', app.jdFileId)
                if (app?.resumeFileId) qs.set('resumeFileId', app.resumeFileId)
                nav(`/ai/match?${qs.toString()}`)
              }}
            >
              去做简历-JD 匹配
            </Button>
          </Space>
        }
      />

      <Card loading={appQ.isLoading}>
        {app ? (
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="公司">{app.company}</Descriptions.Item>
            <Descriptions.Item label="岗位">{app.position}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag>{applicationStatusLabel[app.status]}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="渠道">{app.source || '-'}</Descriptions.Item>
            <Descriptions.Item label="投递时间">{app.appliedAt ? fmt(app.appliedAt) : '-'}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{fmt(app.updatedAt)}</Descriptions.Item>
          </Descriptions>
        ) : (
          <Typography.Text type="secondary">投递不存在或已删除。</Typography.Text>
        )}
      </Card>

      <Card title="编辑投递信息" loading={!app}>
        {app ? (
          <Form
            layout="vertical"
            initialValues={app}
            onFinish={async (v) => {
              await mut.mutateAsync({
                status: v.status as ApplicationStatus,
                source: v.source?.trim() || undefined,
                jdFileId: v.jdFileId || undefined,
                resumeFileId: v.resumeFileId || undefined,
                notes: v.notes?.trim() || undefined,
              })
            }}
          >
            <Form.Item label="状态" name="status">
              <Select
                options={Object.entries(applicationStatusLabel).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </Form.Item>
            <Form.Item label="渠道" name="source">
              <Input />
            </Form.Item>
            <Form.Item label="关联 JD 文件" name="jdFileId">
              <Select allowClear options={fileOptions} />
            </Form.Item>
            <Form.Item label="关联简历文件" name="resumeFileId">
              <Select allowClear options={fileOptions} />
            </Form.Item>
            <Form.Item label="备注" name="notes">
              <Input.TextArea rows={4} />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={mut.isPending}>
              保存
            </Button>
          </Form>
        ) : null}
      </Card>

      <Card title="最近一次匹配结果（resume_jd_match）" loading={analysesQ.isLoading}>
        {latestMatch ? (
          <Space orientation="vertical" style={{ width: '100%' }}>
            <Typography.Text>
              总分：<b>{latestMatch.overallScore}</b>（技能 {latestMatch.skillScore} / 经验{' '}
              {latestMatch.experienceScore}）
            </Typography.Text>
            <div>
              <Typography.Text strong>优势关键词：</Typography.Text>
              {latestMatch.strengths.length ? latestMatch.strengths.map((s) => <Tag key={s}>{s}</Tag>) : ' - '}
            </div>
            <div>
              <Typography.Text strong>缺口关键词：</Typography.Text>
              {latestMatch.missingKeywords.length ? latestMatch.missingKeywords.map((s) => <Tag key={s}>{s}</Tag>) : ' - '}
            </div>
            <div>
              <Typography.Text strong>建议：</Typography.Text>
              <ul style={{ marginTop: 8 }}>
                {latestMatch.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </Space>
        ) : (
          <Typography.Text type="secondary">
            还没有匹配记录。点击右上角“去做简历-JD 匹配”即可生成。
          </Typography.Text>
        )}
      </Card>
    </Space>
  )
}

