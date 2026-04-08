import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Button,
  Card,
  Form,
  Input,
  Select,
  Space,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { listApplications } from '../../features/applications/applications.api'
import { listFiles } from '../../features/files/files.api'
import { runResumeJdMatch, readTextFromFileId } from '../../features/ai/ai.api'
import type { ResumeJDMatchResult } from '../../features/ai/types'

export function MatchPage() {
  const nav = useNavigate()
  const [sp] = useSearchParams()

  const presetAppId = sp.get('appId') ?? undefined
  const presetResumeFileId = sp.get('resumeFileId') ?? undefined
  const presetJdFileId = sp.get('jdFileId') ?? undefined

  const appsQ = useQuery({ queryKey: ['applications'], queryFn: listApplications })
  const filesQ = useQuery({ queryKey: ['files'], queryFn: listFiles })

  const appOptions =
    appsQ.data?.map((a) => ({ label: `${a.company} - ${a.position}`, value: a.id })) ?? []

  const resumeOptions = useMemo(() => {
    const files = filesQ.data ?? []
    return files.filter((f) => f.type === 'resume' || f.type === 'other').map((f) => ({ label: `${f.name} (${f.type})`, value: f.id }))
  }, [filesQ.data])

  const jdOptions = useMemo(() => {
    const files = filesQ.data ?? []
    return files.filter((f) => f.type === 'jd' || f.type === 'other').map((f) => ({ label: `${f.name} (${f.type})`, value: f.id }))
  }, [filesQ.data])

  const [result, setResult] = useState<ResumeJDMatchResult | null>(null)
  const [analysisId, setAnalysisId] = useState<string | null>(null)
  const [mode, setMode] = useState<'file' | 'text'>('file')

  const mut = useMutation({
    mutationFn: runResumeJdMatch,
    onSuccess: ({ analysis, result }) => {
      setResult(result)
      setAnalysisId(analysis.id)
      message.success('已生成匹配结果（已保存到本机浏览器）')
    },
    onError: (e) => message.error(String(e)),
  })

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageHeader
        title="简历 & JD 匹配度"
        subtitle="MVP：用启发式关键词覆盖与相似度打分（无需模型密钥）。后续可在设置页接入大模型实现更高质量建议与自动改写。"
        right={
          <Space>
            {presetAppId ? <Button onClick={() => nav(`/applications/${presetAppId}`)}>返回投递详情</Button> : null}
            <Button onClick={() => nav('/files')}>打开文件库</Button>
          </Space>
        }
      />

      <Card>
        <Tabs
          activeKey={mode}
          onChange={(k) => setMode(k as 'file' | 'text')}
          items={[
            {
              key: 'file',
              label: '从文件库选择',
              children: (
                <Form
                  layout="vertical"
                  initialValues={{
                    applicationId: presetAppId,
                    resumeFileId: presetResumeFileId,
                    jdFileId: presetJdFileId,
                  }}
                  onFinish={async (v) => {
                    const resumeText = await readTextFromFileId(v.resumeFileId)
                    const jdText = await readTextFromFileId(v.jdFileId)
                    if (!resumeText) {
                      message.warning('简历文件暂不支持解析。建议上传 .txt/.md 或切换到“粘贴文本”。')
                    }
                    if (!jdText) {
                      message.warning('JD 文件暂不支持解析。建议上传 .txt/.md 或切换到“粘贴文本”。')
                    }
                    await mut.mutateAsync({
                      applicationId: v.applicationId || undefined,
                      resumeFileId: v.resumeFileId || undefined,
                      jdFileId: v.jdFileId || undefined,
                      resumeText: resumeText || undefined,
                      jdText: jdText || undefined,
                    })
                  }}
                >
                  <Form.Item label="关联投递（可选）" name="applicationId">
                    <Select allowClear options={appOptions} placeholder="把结果回写到某个投递详情页" />
                  </Form.Item>
                  <Form.Item label="简历文件" name="resumeFileId" rules={[{ required: true, message: '请选择简历文件' }]}>
                    <Select options={resumeOptions} placeholder="优先上传 .txt/.md，便于解析" />
                  </Form.Item>
                  <Form.Item label="JD 文件" name="jdFileId" rules={[{ required: true, message: '请选择 JD 文件' }]}>
                    <Select options={jdOptions} placeholder="优先上传 .txt/.md，便于解析" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" loading={mut.isPending}>
                    生成匹配结果
                  </Button>
                </Form>
              ),
            },
            {
              key: 'text',
              label: '粘贴文本',
              children: (
                <Form
                  layout="vertical"
                  initialValues={{ applicationId: presetAppId }}
                  onFinish={async (v) => {
                    await mut.mutateAsync({
                      applicationId: v.applicationId || undefined,
                      resumeText: v.resumeText,
                      jdText: v.jdText,
                    })
                  }}
                >
                  <Form.Item label="关联投递（可选）" name="applicationId">
                    <Select allowClear options={appOptions} placeholder="把结果回写到某个投递详情页" />
                  </Form.Item>
                  <Form.Item label="简历文本" name="resumeText" rules={[{ required: true, message: '请粘贴简历文本' }]}>
                    <Input.TextArea rows={8} placeholder="粘贴纯文本简历（推荐）" />
                  </Form.Item>
                  <Form.Item label="JD 文本" name="jdText" rules={[{ required: true, message: '请粘贴 JD 文本' }]}>
                    <Input.TextArea rows={8} placeholder="粘贴岗位 JD（推荐）" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" loading={mut.isPending}>
                    生成匹配结果
                  </Button>
                </Form>
              ),
            },
          ]}
        />
      </Card>

      <Card title="结果" extra={analysisId ? <Tag>analysisId: {analysisId}</Tag> : null}>
        {result ? (
          <Space orientation="vertical" style={{ width: '100%' }} size={12}>
            <Typography.Title level={4} style={{ margin: 0 }}>
              总分：{result.overallScore}
            </Typography.Title>
            <Typography.Text>
              技能：<b>{result.skillScore}</b>　经验：<b>{result.experienceScore}</b>
            </Typography.Text>

            <div>
              <Typography.Text strong>优势关键词：</Typography.Text>
              {result.strengths.length ? result.strengths.map((s) => <Tag key={s}>{s}</Tag>) : ' - '}
            </div>
            <div>
              <Typography.Text strong>缺口关键词：</Typography.Text>
              {result.missingKeywords.length ? result.missingKeywords.map((s) => <Tag key={s}>{s}</Tag>) : ' - '}
            </div>
            <div>
              <Typography.Text strong>修改建议：</Typography.Text>
              <ul style={{ marginTop: 8 }}>
                {result.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
              下一步：在“简历改写”页接入大模型后，可以基于这些建议自动生成新版简历。
            </Typography.Paragraph>
          </Space>
        ) : (
          <Typography.Text type="secondary">还没有结果。先在上方选择文件或粘贴文本生成。</Typography.Text>
        )}
      </Card>
    </Space>
  )
}

