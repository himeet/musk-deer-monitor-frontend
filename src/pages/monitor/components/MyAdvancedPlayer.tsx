import React, {useEffect, useState} from 'react';
import {PageContainer} from "@ant-design/pro-components";
import {Card} from "antd";
import ReactPlayer from 'react-player';

const MyAdvancedPlayer = () => {

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <PageContainer>
      <Card title="视频播放测试">
        {/* 3. 只有当 isClient 为 true 时，才渲染播放器 */}
        {isClient ? (
          <ReactPlayer
            url='https://www.w3schools.com/html/mov_bbb.mp4' // 请务必换一个确信有效的链接测试
            controls={true}
            width="100%"
            height="800px" // 给一个明确的高度，防止被压缩为 0
          />
        ) : (
          <div>正在加载播放器...</div>
        )}

        // 在 ReactPlayer 下面加一行原生标签对比测试
        {isClient ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* 1. 这是原来的 ReactPlayer */}
            <ReactPlayer
              url='https://www.w3schools.com/html/mov_bbb.mp4'
              controls={true}
              width="100%"
              height="300px"
            />

            {/* 2. 这是原生 HTML 标签 (如果这个能放，说明是 ReactPlayer 的问题) */}
            <div style={{ border: '2px solid red', padding: '10px' }}>
              <h3>原生标签测试：</h3>
              <video
                src="https://www.w3schools.com/html/mov_bbb.mp4"
                controls
                width="100%"
                height="300"
                preload="auto"
              />
            </div>

          </div>
        ) : (
          <div>加载中...</div>
        )}
      </Card>
    </PageContainer>
  );
};

export default MyAdvancedPlayer;
