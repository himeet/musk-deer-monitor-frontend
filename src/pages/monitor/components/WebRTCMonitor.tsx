import React, { useState, useRef, useEffect } from 'react';
import { Button, Space, message, Spin } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, ReloadOutlined, ExpandOutlined } from '@ant-design/icons';
import Peer from 'simple-peer';
import 'webrtc-adapter';

interface WebRTCMonitorProps {
  url: string;
  name: string;
  config?: RTCConfiguration;
}

const WebRTCMonitor: React.FC<WebRTCMonitorProps> = ({ url, name, config }) => {
  const [playing, setPlaying] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [peerConnected, setPeerConnected] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const peerRef = useRef<Peer.Instance | null>(null);

  // 默认的WebRTC配置
  const defaultConfig: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' },
    ],
    iceCandidatePoolSize: 10,
  };

  const rtcConfig = config || defaultConfig;

  useEffect(() => {
    console.log('WebRTCMonitor组件挂载，URL:', url);
    initializeWebRTC();

    return () => {
      cleanupWebRTC();
    };
  }, [url]);

  const initializeWebRTC = async () => {
    try {
      setLoading(true);
      setError(null);
      setPeerConnected(false);

      // 清理之前的连接
      cleanupWebRTC();

      // 创建新的Peer连接
      const peer = new Peer({
        initiator: true,
        trickle: true,
        config: rtcConfig,
        stream: false, // 我们不发送流，只接收
      });

      peerRef.current = peer;

      // 设置事件监听
      peer.on('signal', (data) => {
        console.log('WebRTC signal data:', data);
        // 这里应该将signal数据发送到信令服务器
        // 对于演示，我们假设URL就是WebSocket信令服务器地址
        sendSignalToServer(data);
      });

      peer.on('connect', () => {
        console.log('WebRTC连接建立');
        setPeerConnected(true);
        setLoading(false);
      });

      peer.on('stream', (stream) => {
        console.log('收到视频流');
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setLoading(false);
        }
      });

      peer.on('data', (data) => {
        console.log('收到数据:', data);
      });

      peer.on('error', (err) => {
        console.error('WebRTC错误:', err);
        setError(`WebRTC连接错误: ${err.message}`);
        message.error(`监控点 "${name}" WebRTC连接失败`);
        setLoading(false);
      });

      peer.on('close', () => {
        console.log('WebRTC连接关闭');
        setPeerConnected(false);
        setError('WebRTC连接已关闭');
        setLoading(false);
      });

    } catch (err: any) {
      console.error('初始化WebRTC失败:', err);
      setError(`初始化WebRTC失败: ${err.message}`);
      message.error(`监控点 "${name}" 初始化失败`);
      setLoading(false);
    }
  };

  const sendSignalToServer = (data: any) => {
    // 这里应该通过WebSocket发送signal数据到信令服务器
    // 对于演示，我们假设URL是WebSocket地址
    console.log('发送signal到服务器:', data);

    // 模拟从服务器接收answer
    setTimeout(() => {
      // 在实际应用中，这里应该从服务器接收answer
      // 然后调用 peer.signal(answer)
      if (peerRef.current) {
        // 这里应该使用真实的answer数据
        // peerRef.current.signal(serverAnswer);
      }
    }, 1000);
  };

  const cleanupWebRTC = () => {
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }

    setPeerConnected(false);
  };

  const handlePlay = () => {
    setPlaying(true);
    if (videoRef.current) {
      videoRef.current.play().catch(err => {
        setError(`播放失败: ${err.message}`);
        message.error(`监控点 "${name}" 播放失败`);
      });
    }
  };

  const handlePause = () => {
    setPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleReload = () => {
    setLoading(true);
    setError(null);
    cleanupWebRTC();
    initializeWebRTC();
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  // 监听全屏变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // 控制视频播放/暂停
  useEffect(() => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.play().catch(err => {
          setError(`播放失败: ${err.message}`);
          message.error(`监控点 "${name}" 播放失败`);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [playing]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: 240,
        backgroundColor: '#000',
        borderRadius: 8,
        overflow: 'hidden',
      }}
    >
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            zIndex: 10,
          }}
        >
          <Spin size="large" tip={peerConnected ? '加载视频流...' : '建立WebRTC连接...'} />
        </div>
      )}

      {error && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: '#fff',
            zIndex: 10,
            padding: 20,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 16, marginBottom: 8 }}>WebRTC连接失败</div>
          <div style={{ fontSize: 12, color: '#ccc', marginBottom: 16 }}>{error}</div>
          <Button type="primary" size="small" onClick={handleReload}>
            重试连接
          </Button>
        </div>
      )}

      <video
        ref={videoRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
        muted
        playsInline
        autoPlay
        onError={(e) => {
          const video = e.target as HTMLVideoElement;
          const errorMessage = video.error?.message || '视频播放错误';
          setError(`视频播放失败: ${errorMessage}`);
          message.error(`监控点 "${name}" 播放失败: ${errorMessage}`);
          setLoading(false);
        }}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(transparent, rgba(0, 0, 0, 0.7))',
          padding: '8px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 5,
        }}
      >
        <Space>
          {playing ? (
            <Button
              type="text"
              icon={<PauseCircleOutlined />}
              onClick={handlePause}
              style={{ color: '#fff' }}
              size="small"
            />
          ) : (
            <Button
              type="text"
              icon={<PlayCircleOutlined />}
              onClick={handlePlay}
              style={{ color: '#fff' }}
              size="small"
            />
          )}
          <Button
            type="text"
            icon={<ReloadOutlined />}
            onClick={handleReload}
            style={{ color: '#fff' }}
            size="small"
          />
        </Space>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: peerConnected ? '#52c41a' : '#ff4d4f',
            }}
          />
          <span style={{ color: '#fff', fontSize: 12 }}>
            {peerConnected ? '已连接' : '连接中...'}
          </span>
          <Button
            type="text"
            icon={<ExpandOutlined />}
            onClick={handleFullscreen}
            style={{ color: '#fff' }}
            size="small"
          />
        </div>
      </div>

      {!playing && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 5,
          }}
        >
          <Button
            type="primary"
            shape="circle"
            icon={<PlayCircleOutlined />}
            size="large"
            onClick={handlePlay}
          />
        </div>
      )}
    </div>
  );
};

export default WebRTCMonitor;