import { PageContainer } from '@ant-design/pro-components';
import { Card, Row, Col, Typography, Badge, Space, Button, Modal, message, Empty, List, Spin } from 'antd';
import { AlertOutlined, VideoCameraOutlined, PlayCircleOutlined, EyeOutlined } from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { queryGroupMonitorList } from '@/services/ant-design-pro/api';

const { Title, Text } = Typography;

// 告警视频接口（适配后端返回的数据结构）
interface AlarmVideo {
  videoId: string;
  videoTitle: string;
  videoTimestamp: string;
  duration: string;
  videoUrl: string;
  alarmType: string;
}

// 圈舍接口（适配后端返回的数据结构）
interface Pen {
  penId: string;
  penName: string;
  penDescription: string;
  muskDeer: string;
  cameraLiveAddr: string;
  hasAlarm: boolean;
  alarmVideos: AlarmVideo[];
}

// 组接口（适配后端返回的数据结构）
interface Group {
  groupId: string;
  groupName: string;
  groupDescription: string;
  penCount: number;
  hasAlarm: boolean;
  pens: Pen[];
}

const GroupMonitorPage: React.FC = () => {
  const [selectedPenAlarms, setSelectedPenAlarms] = useState<AlarmVideo[]>([]);
  const [allAlarmsModalVisible, setAllAlarmsModalVisible] = useState(false);
  const [selectedPenName, setSelectedPenName] = useState<string>('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 加载数据
  useEffect(() => {
    fetchGroupMonitorData();
  }, []);

  const fetchGroupMonitorData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await queryGroupMonitorList();

      // 检查响应格式
      if (response && response.code === 'SUCCESS' && response.data && Array.isArray(response.data.groups)) {
        setGroups(response.data.groups as Group[]);
      } else if (response && response.code !== 'SUCCESS') {
        // 服务器返回错误
        setGroups([]);
        const errorMsg = response?.message || '服务器返回错误';
        message.error(errorMsg);
        setError(errorMsg);
      } else {
        // 数据格式错误
        setGroups([]);
        const errorMsg = '数据格式错误，未获取到监控数据';
        message.warning(errorMsg);
        setError(errorMsg);
      }
    } catch (err) {
      console.error('获取监控数据失败:', err);
      setError('获取监控数据失败，请稍后重试');
      message.error('获取监控数据失败');
    } finally {
      setLoading(false);
    }
  };

  const [selectedVideo, setSelectedVideo] = useState<AlarmVideo | null>(null);
  const [videoModalVisible, setVideoModalVisible] = useState(false);

  // 播放告警视频
  const handlePlayAlarmVideo = (video: AlarmVideo) => {
    setSelectedVideo(video);
    setVideoModalVisible(true);
  };

  // 查看所有告警视频
  const handleViewAllAlarms = (penName: string, alarms: AlarmVideo[]) => {
    // 按时间倒序排序
    const sortedAlarms = [...alarms].sort((a, b) =>
      new Date(b.videoTimestamp).getTime() - new Date(a.videoTimestamp).getTime()
    );
    setSelectedPenAlarms(sortedAlarms);
    setSelectedPenName(penName);
    setAllAlarmsModalVisible(true);
  };

  // 获取告警类型标签
  const getAlarmTypeLabel = (type: string) => {
    switch (type) {
      case '移动侦测':
        return { text: '移动侦测', color: 'blue' };
      case '异常行为':
        return { text: '异常行为', color: 'orange' };
      case 'motion':
        return { text: '运动检测', color: 'blue' };
      case 'intrusion':
        return { text: '入侵检测', color: 'red' };
      case 'abnormal':
        return { text: '异常行为', color: 'orange' };
      default:
        return { text: type || '未知', color: 'default' };
    }
  };

  // 计算摄像头数量（根据实时摄像头地址判断）
  const getCameraCount = (pen: Pen) => {
    // 如果有实时摄像头地址，则至少有一个摄像头
    return pen.cameraLiveAddr ? 1 : 0;
  };

  // 获取圈舍显示名称
  const getPenDisplayName = (pen: Pen) => {
    if (pen.penName) return pen.penName;
    if (pen.muskDeer) return `麝鹿: ${pen.muskDeer}`;
    return `圈舍: ${pen.penId?.slice(-4) || '未知'}`;
  };

  // 获取圈舍描述
  const getPenDescription = (pen: Pen) => {
    if (pen.penDescription) return pen.penDescription;
    if (pen.muskDeer) return `麝鹿编号: ${pen.muskDeer}`;
    return '';
  };

  // 渲染加载状态
  if (loading) {
    return (
      <PageContainer>
        <div style={{ textAlign: 'center', padding: '100px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>加载监控数据中...</div>
        </div>
      </PageContainer>
    );
  }

  // 渲染错误状态
  if (error) {
    return (
      <PageContainer>
        <div style={{ textAlign: 'center', padding: '100px 0' }}>
          <Empty
            description={
              <div>
                <div style={{ marginBottom: 8 }}>{error}</div>
                <Button type="primary" onClick={fetchGroupMonitorData}>
                  重新加载
                </Button>
              </div>
            }
          />
        </div>
      </PageContainer>
    );
  }

  // 渲染空状态
  if (groups.length === 0) {
    return (
      <PageContainer>
        <Title level={2}>麝鹿养殖监控系统</Title>
        <Text type="secondary">实时监控各组圈舍状态，查看告警视频</Text>
        <div style={{ marginTop: 24, textAlign: 'center', padding: '100px 0' }}>
          <Empty
            description="暂无监控数据"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Title level={2}>麝鹿养殖监控系统</Title>
      <Text type="secondary">实时监控各组圈舍状态，查看告警视频</Text>

      <div style={{ marginTop: 24 }}>
        {groups.map((group) => (
          <Card
            key={group.groupId}
            title={
              <Space>
                <span>{group.groupName}</span>
                {group.hasAlarm && (
                  <Badge
                    count={<AlertOutlined style={{ color: '#ff4d4f' }} />}
                    style={{ backgroundColor: '#fff2f0', border: '1px solid #ffccc7' }}
                  />
                )}
              </Space>
            }
            extra={
              <Space>
                <Text type="secondary">{group.groupDescription}</Text>
                <Badge
                  count={group.penCount}
                  showZero
                  style={{ backgroundColor: group.hasAlarm ? '#ff4d4f' : '#52c41a' }}
                />
              </Space>
            }
            style={{ marginBottom: 16 }}
          >
            <Row gutter={[16, 16]}>
              {group.pens?.map((pen) => (
                <Col key={pen.penId} xs={24} sm={12} lg={8}>
                  <Card
                    size="small"
                    title={
                      <Space>
                        <span>{getPenDisplayName(pen)}</span>
                        {pen.hasAlarm && (
                          <Badge
                            count={<AlertOutlined style={{ color: '#ff4d4f' }} />}
                            style={{ backgroundColor: '#fff2f0', border: '1px solid #ffccc7' }}
                          />
                        )}
                      </Space>
                    }
                    extra={
                      <Space>
                        <VideoCameraOutlined />
                        <Text type="secondary">{getCameraCount(pen)}</Text>
                      </Space>
                    }
                  >
                    <div style={{ marginBottom: 8, minHeight: '40px' }}>
                      <Text type="secondary">{getPenDescription(pen)}</Text>
                    </div>

                    {/* 告警视频列表 - 始终显示标题 */}
                    <div style={{ marginTop: 12, minHeight: '280px' }}>
                      <Text strong>告警视频：</Text>
                      <div style={{ marginTop: 8 }}>
                        {pen.hasAlarm && pen.alarmVideos && pen.alarmVideos.length > 0 ? (
                          <>
                            {/* 显示实际告警视频 */}
                            {pen.alarmVideos.slice(0, 3).map((video) => {
                              const alarmType = getAlarmTypeLabel(video.alarmType);
                              return (
                                <div
                                  key={video.videoId}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 12px',
                                    marginBottom: 8,
                                    backgroundColor: '#fafafa',
                                    borderRadius: 4,
                                    border: '1px solid #f0f0f0',
                                    minHeight: '64px'
                                  }}
                                >
                                  <div style={{ flex: 1 }}>
                                    <div>
                                      <Badge
                                        color={alarmType.color}
                                        text={alarmType.text}
                                        style={{ marginRight: 8 }}
                                      />
                                      <Text strong>{video.videoTitle || '告警视频'}</Text>
                                    </div>
                                    <div>
                                      <Text type="secondary" style={{ fontSize: 12 }}>
                                        {video.videoTimestamp} · {video.duration}
                                      </Text>
                                    </div>
                                  </div>
                                  <Button
                                    type="link"
                                    icon={<PlayCircleOutlined />}
                                    onClick={() => handlePlayAlarmVideo(video)}
                                  >
                                    播放
                                  </Button>
                                </div>
                              );
                            })}

                            {/* 如果视频不足3个，用虚线卡片填充并提示 */}
                            {Array.from({ length: Math.max(0, 3 - pen.alarmVideos.length) }).map((_, index) => (
                              <div
                                key={`empty-${index}`}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  height: '64px',
                                  marginBottom: 8,
                                  border: '1px dashed #d9d9d9',
                                  borderRadius: 4,
                                  backgroundColor: '#fafafa'
                                }}
                              >
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  无更多告警视频
                                </Text>
                              </div>
                            ))}

                            {/* 查看更多按钮 */}
                            {pen.alarmVideos.length > 3 && (
                              <div style={{ textAlign: 'center', marginTop: 8 }}>
                                <Button
                                  type="link"
                                  icon={<EyeOutlined />}
                                  onClick={() => handleViewAllAlarms(getPenDisplayName(pen), pen.alarmVideos)}
                                >
                                  查看更多 ({pen.alarmVideos.length - 3}个)
                                </Button>
                              </div>
                            )}
                          </>
                        ) : (
                          // 无告警视频的情况
                          <>
                            {Array.from({ length: 3 }).map((_, index) => (
                              <div
                                key={`no-alarm-${index}`}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  height: '64px',
                                  marginBottom: 8,
                                  border: '1px dashed #d9d9d9',
                                  borderRadius: 4,
                                  backgroundColor: '#fafafa'
                                }}
                              >
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  无更多告警视频
                                </Text>
                              </div>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        ))}
      </div>

      {/* 视频播放模态框 */}
      <Modal
        title={selectedVideo ? (selectedVideo.videoTitle || '告警视频播放') : '告警视频播放'}
        open={videoModalVisible}
        onCancel={() => setVideoModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        {selectedVideo && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Badge
                  color={getAlarmTypeLabel(selectedVideo.alarmType).color}
                  text={getAlarmTypeLabel(selectedVideo.alarmType).text}
                />
                <Text type="secondary">时间：{selectedVideo.videoTimestamp}</Text>
                <Text type="secondary">时长：{selectedVideo.duration}</Text>
              </Space>
            </div>
            <video
              controls
              autoPlay
              style={{ width: '100%', borderRadius: 8 }}
              src={selectedVideo.videoUrl}
            >
              您的浏览器不支持视频播放
            </video>
          </div>
        )}
      </Modal>

      {/* 所有告警视频模态框 */}
      <Modal
        title={`${selectedPenName} - 所有告警视频`}
        open={allAlarmsModalVisible}
        onCancel={() => setAllAlarmsModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        {selectedPenAlarms.length > 0 ? (
          <List
            dataSource={selectedPenAlarms}
            renderItem={(video) => {
              const alarmType = getAlarmTypeLabel(video.alarmType);
              return (
                <List.Item
                  actions={[
                    <Button
                      key="play"
                      type="link"
                      icon={<PlayCircleOutlined />}
                      onClick={() => {
                        setAllAlarmsModalVisible(false);
                        handlePlayAlarmVideo(video);
                      }}
                    >
                      播放
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Badge
                        color={alarmType.color}
                        text={alarmType.text}
                      />
                    }
                    title={video.videoTitle || '告警视频'}
                    description={
                      <Space direction="vertical" size={2}>
                        <Text type="secondary">{video.videoTimestamp}</Text>
                        <Text type="secondary">时长：{video.duration}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              );
            }}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="暂无告警视频"
            style={{ margin: '40px 0' }}
          />
        )}
      </Modal>
    </PageContainer>
  );
};

export default GroupMonitorPage;
