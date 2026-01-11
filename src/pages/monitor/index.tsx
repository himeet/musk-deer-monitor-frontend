import {PageContainer} from '@ant-design/pro-components';
import {Button, Card, Col, Row, Space, Modal, Form, Input, message, Select} from 'antd';
import React, {useState} from 'react';
import {EditOutlined, PlusOutlined, DeleteOutlined} from '@ant-design/icons';
import CameraMonitor from './components/CameraMonitor';
import WebRTCMonitor from './components/WebRTCMonitor';
import MyAdvancedPlayer from "@/pages/monitor/components/MyAdvancedPlayer";
import VideoPlayer from "@/pages/monitor/components/VideoPlayer";

interface CameraSource {
  id: string;
  name: string;
  url: string;
  type: 'mp4' | 'hls' | 'webrtc';
  description?: string;
}

const MonitorPage: React.FC = () => {
  const [cameraSources, setCameraSources] = useState<CameraSource[]>([
    {
      id: '1',
      name: '监控点1',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      type: 'mp4',
      description: '主入口监控'
    },
    {
      id: '2',
      name: '监控点2',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      type: 'mp4',
      description: '停车场监控'
    },
    {
      id: '3',
      name: '监控点3',
      url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
      type: 'hls',
      description: '大厅监控'
    },
    {
      id: '4',
      name: '监控点4',
      url: 'wss://your-webrtc-server.com/ws',
      type: 'webrtc',
      description: '走廊监控 (WebRTC)'
    },
    {
      id: '5',
      name: '监控点5',
      url: 'wss://another-webrtc-server.com/ws',
      type: 'webrtc',
      description: '办公室监控 (WebRTC)'
    },
    {
      id: '6',
      name: '监控点6',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      type: 'mp4',
      description: '仓库监控'
    },
  ]);

  const [editingSource, setEditingSource] = useState<CameraSource | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  // 每行显示3个监控画面
  const camerasPerRow = 3;

  // 将监控源分组，每行3个
  const groupedCameras = [];
  for (let i = 0; i < cameraSources.length; i += camerasPerRow) {
    groupedCameras.push(cameraSources.slice(i, i + camerasPerRow));
  }

  const handleEdit = (camera: CameraSource) => {
    setEditingSource(camera);
    form.setFieldsValue(camera);
    setIsModalVisible(true);
  };

  const handleAdd = () => {
    setEditingSource(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    setCameraSources(cameraSources.filter(source => source.id !== id));
    message.success('监控源已删除');
  };

  const handleModalOk = () => {
    form.validateFields().then(values => {
      if (editingSource) {
        // 编辑现有监控源
        setCameraSources(cameraSources.map(source =>
          source.id === editingSource.id ? {...values, id: editingSource.id} : source
        ));
        message.success('监控源已更新');
      } else {
        // 添加新监控源
        const newSource = {
          ...values,
          id: Date.now().toString(),
        };
        setCameraSources([...cameraSources, newSource]);
        message.success('监控源已添加');
      }
      setIsModalVisible(false);
      form.resetFields();
    });
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  return (
    <PageContainer>
      <MyAdvancedPlayer/>
      {/*<VideoPlayer/>*/}
      {/*<Card>*/}
      {/*  <Space direction="vertical" size="large" style={{ width: '100%' }}>*/}
      {/*    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>*/}
      {/*      <h2>实时监控画面</h2>*/}
      {/*      <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>*/}
      {/*        添加监控源*/}
      {/*      </Button>*/}
      {/*    </div>*/}

      {/*    {groupedCameras.map((rowCameras, rowIndex) => (*/}
      {/*      <Row key={rowIndex} gutter={[16, 16]}>*/}
      {/*        {rowCameras.map(camera => (*/}
      {/*          <Col key={camera.id} span={24 / camerasPerRow}>*/}
      {/*            <Card*/}
      {/*              title={*/}
      {/*                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>*/}
      {/*                  {camera.name}*/}
      {/*                  <span*/}
      {/*                    style={{*/}
      {/*                      fontSize: 10,*/}
      {/*                      padding: '2px 6px',*/}
      {/*                      borderRadius: 4,*/}
      {/*                      backgroundColor: camera.type === 'webrtc' ? '#1890ff' : '#52c41a',*/}
      {/*                      color: '#fff',*/}
      {/*                    }}*/}
      {/*                  >*/}
      {/*                    {camera.type === 'webrtc' ? 'WebRTC' : camera.type.toUpperCase()}*/}
      {/*                  </span>*/}
      {/*                </div>*/}
      {/*              }*/}
      {/*              extra={*/}
      {/*                <Space>*/}
      {/*                  <Button*/}
      {/*                    type="text"*/}
      {/*                    icon={<EditOutlined />}*/}
      {/*                    size="small"*/}
      {/*                    onClick={() => handleEdit(camera)}*/}
      {/*                  />*/}
      {/*                  <Button*/}
      {/*                    type="text"*/}
      {/*                    icon={<DeleteOutlined />}*/}
      {/*                    size="small"*/}
      {/*                    danger*/}
      {/*                    onClick={() => handleDelete(camera.id)}*/}
      {/*                  />*/}
      {/*                </Space>*/}
      {/*              }*/}
      {/*            >*/}
      {/*              {camera.type === 'webrtc' ? (*/}
      {/*                <WebRTCMonitor*/}
      {/*                  url={camera.url}*/}
      {/*                  name={camera.name}*/}
      {/*                />*/}
      {/*              ) : (*/}
      {/*                <CameraMonitor*/}
      {/*                  url={camera.url}*/}
      {/*                  name={camera.name}*/}
      {/*                />*/}
      {/*              )}*/}
      {/*              {camera.description && (*/}
      {/*                <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>*/}
      {/*                  {camera.description}*/}
      {/*                </div>*/}
      {/*              )}*/}
      {/*            </Card>*/}
      {/*          </Col>*/}
      {/*        ))}*/}
      {/*      </Row>*/}
      {/*    ))}*/}

      {/*    {cameraSources.length === 0 && (*/}
      {/*      <div style={{ textAlign: 'center', padding: 40 }}>*/}
      {/*        <p>暂无监控源，请点击"添加监控源"按钮添加</p>*/}
      {/*      </div>*/}
      {/*    )}*/}
      {/*  </Space>*/}
      {/*</Card>*/}

      <Modal
        title={editingSource ? '编辑监控源' : '添加监控源'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={editingSource || {type: 'mp4'}}
        >
          <Form.Item
            name="name"
            label="监控点名称"
            rules={[{required: true, message: '请输入监控点名称'}]}
          >
            <Input placeholder="例如：主入口监控"/>
          </Form.Item>

          <Form.Item
            name="type"
            label="视频流类型"
            rules={[{required: true, message: '请选择视频流类型'}]}
          >
            <Select placeholder="选择视频流类型">
              <Select.Option value="mp4">MP4视频文件</Select.Option>
              <Select.Option value="hls">HLS流媒体</Select.Option>
              <Select.Option value="webrtc">WebRTC实时流</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="url"
            label="视频流地址"
            rules={[{required: true, message: '请输入视频流地址'}]}
          >
            <Input placeholder={
              form.getFieldValue('type') === 'webrtc'
                ? '例如：wss://your-webrtc-server.com/ws'
                : '例如：https://example.com/stream.m3u8'
            }/>
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea
              placeholder="可选：监控点位置、用途等描述信息"
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default MonitorPage;
