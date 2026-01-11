import React from 'react';

// 如果视频在本地 src 文件夹中，需要这样导入
// import localVideo from './assets/my-video.mp4';

const VideoPlayer = () => {
  const ossUrl = "https://stream7.iqilu.com/10339/upload_transcode/202002/18/20200218114723HDu3hhxqIT.mp4";

  return (
    <div className="video-container">
      <h3>原生 HTML5 播放器</h3>
      <video
        width="640"
        height="360"
        controls       // 显示播放/暂停、音量等控件
        preload="metadata" // 仅预加载元数据，节省流量
        poster="https://example.com/poster-image.jpg" // 视频加载前显示的封面图
        style={{ borderRadius: '8px' }}
      >
        <source src={ossUrl} type="video/mp4" />
        您的浏览器不支持 HTML5 视频。
      </video>
    </div>
  );
};

export default VideoPlayer;
