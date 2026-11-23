import { useState } from 'react'
import { Card, Row, Col, Button, Modal, Form, Input, Tag, Space, Empty, List, Checkbox, Popconfirm, message } from 'antd'
import { PlusOutlined, CheckCircleOutlined, CloseCircleOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'

/**
 * 任务管理页组件
 *
 * Props:
 *   - projectList: 项目列表数组（每个 project 包含 tasks 子数组）
 *   - onAddTask: 新增任务回调 (projectId, taskTitle)
 *   - onToggleTask: 切换任务完成状态回调 (projectId, taskId)
 *   - onDeleteTask: 删除任务回调 (projectId, taskId)
 */
export default function Tasks({ projectList = [], onAddTask, onToggleTask, onDeleteTask }) {
  // 控制"新建任务"弹窗的显示与隐藏
  const [isModalOpen, setIsModalOpen] = useState(false)

  // 当前选中的项目 ID（用于确定新建任务归属哪个项目）
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  // Ant Design 表单实例
  const [form] = Form.useForm()

  // 统计所有任务总数
  const allTasks = projectList.flatMap((p) => p.tasks || [])
  const completedCount = allTasks.filter((t) => t.completed).length
  const pendingCount = allTasks.length - completedCount

  // 点击某个项目卡片的"新增任务"按钮
  const handleOpenModal = (projectId) => {
    setSelectedProjectId(projectId)
    setIsModalOpen(true)
  }

  // 取消关闭弹窗
  const handleCloseModal = () => {
    setIsModalOpen(false)
    form.resetFields()
    setSelectedProjectId(null)
  }

  // 弹窗表单校验通过，点击"确定"提交
  const handleFormFinish = (values) => {
    const taskTitle = values.title ? values.title.trim() : ''
    if (!taskTitle || !selectedProjectId) {
      message.warning('请输入任务标题并选择项目')
      return
    }

    if (onAddTask) {
      onAddTask(selectedProjectId, taskTitle)
      message.success('任务已添加')
    }

    // 关闭弹窗并清空输入框
    setIsModalOpen(false)
    form.resetFields()
    setSelectedProjectId(null)
  }

  // 切换任务完成状态
  const handleToggle = (projectId, taskId) => {
    if (onToggleTask) {
      onToggleTask(projectId, taskId)
    }
  }

  // 删除任务
  const handleDelete = (projectId, taskId) => {
    if (onDeleteTask) {
      onDeleteTask(projectId, taskId)
      message.success('任务已删除')
    }
  }

  return (
    <div className="task-management">
      {/* 1. 顶部统计栏 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>任务看板</h2>
          <span style={{ color: '#8c8c8c', fontSize: '13px' }}>
            共 {allTasks.length} 个任务 · 已完成 <span style={{ color: '#52c41a' }}>{completedCount}</span> · 进行中{' '}
            <span style={{ color: '#faad14' }}>{pendingCount}</span>
          </span>
        </div>
      </div>

      {/* 2. 按项目分组展示任务列表 */}
      {projectList.length === 0 ? (
        <Empty
          style={{ marginTop: 60 }}
          description="暂无项目，请先在「项目管理」中创建项目后再添加任务！"
        />
      ) : (
        <Row gutter={[16, 16]}>
          {projectList.map((project) => {
            const tasks = project.tasks || []
            return (
              <Col xs={24} sm={12} lg={8} key={project.id}>
                <Card
                  title={
                    <span style={{ fontWeight: 'bold' }}>
                      {project.name}
                    </span>
                  }
                  extra={
                    <Space size={4}>
                      <Tag color="blue">{tasks.filter((t) => t.completed).length}/{tasks.length}</Tag>
                      <Button
                        type="primary"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={() => handleOpenModal(project.id)}
                      >
                        新任务
                      </Button>
                    </Space>
                  }
                  style={{ height: '100%' }}
                >
                  {tasks.length === 0 ? (
                    <Empty
                      style={{ margin: '24px 0' }}
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="暂无任务，点击右上角「新任务」添加"
                    />
                  ) : (
                    <List
                      size="small"
                      dataSource={tasks}
                      renderItem={(task) => (
                        <List.Item
                          style={{
                            padding: '8px 4px',
                            borderBottom: '1px solid #f0f0f0'
                          }}
                          actions={[
                            <Popconfirm
                              key="delete"
                              title="确定删除这个任务吗？"
                              onConfirm={() => handleDelete(project.id, task.id)}
                              okText="删除"
                              cancelText="取消"
                            >
                              <Button
                                type="text"
                                size="small"
                                danger
                                icon={<DeleteOutlined />}
                              />
                            </Popconfirm>
                          ]}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              width: '100%'
                            }}
                          >
                            <Checkbox
                              checked={task.completed}
                              onChange={() => handleToggle(project.id, task.id)}
                            />
                            <span
                              style={{
                                flex: 1,
                                textDecoration: task.completed ? 'line-through' : 'none',
                                color: task.completed ? '#bfbfbf' : 'inherit'
                              }}
                            >
                              {task.title}
                            </span>
                            {task.completed ? (
                              <CheckCircleOutlined style={{ color: '#52c41a' }} />
                            ) : (
                              <CloseCircleOutlined style={{ color: '#d9d9d9' }} />
                            )}
                          </div>
                        </List.Item>
                      )}
                    />
                  )}
                </Card>
              </Col>
            )
          })}
        </Row>
      )}

      {/* 3. 新建任务 Modal 对话框 */}
      <Modal
        title="新建任务"
        open={isModalOpen}
        onCancel={handleCloseModal}
        onOk={() => form.submit()}
        okText="添加"
        cancelText="取消"
      >
        <div style={{ marginBottom: '12px', color: '#8c8c8c', fontSize: '13px' }}>
          归属项目：{projectList.find((p) => p.id === selectedProjectId)?.name || '—'}
        </div>
        <Form form={form} layout="vertical" onFinish={handleFormFinish}>
          <Form.Item
            label="任务标题"
            name="title"
            rules={[{ required: true, message: '请输入任务标题！' }]}
          >
            <Input placeholder="例如：完成项目需求文档初稿" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
