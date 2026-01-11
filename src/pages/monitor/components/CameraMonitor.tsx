import React, { useState, useRef, useEffect } from 'react';
import { Button, Space, message, Spin } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, ReloadOutlined, ExpandOutlined } from '@ant-design/icons';

interface CameraMonitorProps {
  url: string;
  name: string;
}

const CameraMonitor: React.FC<CameraMonitorProps> = ({ url, name }) => {
  const [playing, setPlaying] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentUrl, setCurrentUrl] = useState(url);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 重置状态当URL变化时
    setCurrentUrl(url);
    setLoading(true);
    setError(null);
  }, [url]);

  const handlePlay = () => {
    setPlaying(true);
  };

  const handlePause = () => {
    setPlaying(false);
  };

  const handleReload = () => {
    setLoading(true);
    setError(null);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.load();
    }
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

  const handleVideoReady = () => {
    setLoading(false);
    setError(null);
  };

  const handleVideoPlay = () => {
    setLoading(false);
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
          <Spin size="large" tip="加载中..." />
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
          <div style={{ fontSize: 16, marginBottom: 8 }}>视频加载失败</div>
          <div style={{ fontSize: 12, color: '#ccc', marginBottom: 16 }}>{error}</div>
          <Button type="primary" size="small" onClick={handleReload}>
            重试
          </Button>
        </div>
      )}

      <video
        ref={videoRef}
        src={currentUrl}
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
        preload="auto"
        crossOrigin="anonymous"
        onCanPlay={handleVideoReady}
        onPlay={handleVideoPlay}
        onPause={() => setPlaying(false)}
        onError={(e) => {
          const video = e.target as HTMLVideoElement;
          const errorMessage = video.error?.message || '请检查视频源地址';
          setError(`视频加载失败: ${errorMessage}`);
          message.error(`监控点 "${name}" 加载失败: ${errorMessage}`);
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

        <Button
          type="text"
          icon={<ExpandOutlined />}
          onClick={handleFullscreen}
          style={{ color: '#fff' }}
          size="small"
        />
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

export default CameraMonitor;