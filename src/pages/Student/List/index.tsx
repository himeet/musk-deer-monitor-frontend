import React, { useRef } from 'react';
import { PageContainer } from '@ant-design/pro-components';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { Button, Space, Tag, Avatar, message } from 'antd';
import { PlusOutlined, UserOutlined, CameraFilled, DownOutlined, UploadOutlined, ExportOutlined } from '@ant-design/icons';
import { getStudentList } from '@/services/ant-design-pro/api'; // 引入刚才定义的API

// 视觉约束：主题色
const PRIMARY_COLOR = '#1990FF';

const StudentList: React.FC = () => {
  const actionRef = useRef<ActionType>();

  // 定义表格列
  const columns: ProColumns<API.StudentListItem>[] = [
    {
      title: '校区名称',
      dataIndex: 'campusName',
      valueType: 'select',
      valueEnum: {
        all: { text: '全部校区', status: 'Default' },
        elite: { text: '精英体育', status: 'Success' },
      },
      fieldProps: {
        placeholder: '请选择所属校区',
      },
      width: 100,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      width: 100,
      render: (dom, entity) => (
        <a style={{ color: '#ff4d4f', fontWeight: 'bold' }} onClick={() => message.info(`点击了${entity.name}`)}>
          {dom}
        </a>
      ),
      // 搜索框配置
      fieldProps: {
        placeholder: '请输入学员姓名/手机号',
      },
      title: (
        <span>姓名</span> // 搜索栏里标签名为“搜索学员”，但列头显示“姓名”，ProTable会自动处理，这里简单处理列头
      )
    },
    // 专门用于搜索栏的字段，不在表格中显示
    {
      title: '搜索学员',
      dataIndex: 'keyword',
      hideInTable: true,
      fieldProps: {
        placeholder: '请输入学员姓名/手机号',
      },
    },
    {
      title: '搜索年级',
      dataIndex: 'grade',
      hideInTable: true,
      valueType: 'select',
      fieldProps: { placeholder: '请选择搜索年级' },
    },
    {
      title: '所在班级',
      dataIndex: 'queryClass',
      hideInTable: true,
      valueType: 'select',
      fieldProps: { placeholder: '请选择所在班级' },
    },
    // --- 表格实际展示列 ---
    {
      title: '性别',
      dataIndex: 'gender',
      hideInSearch: true,
      width: 60,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      hideInSearch: true,
      width: 120,
    },
    {
      title: '生日',
      dataIndex: 'birthday',
      valueType: 'date',
      hideInSearch: true,
      width: 100,
      sorter: true,
    },
    {
      title: '人脸录入',
      dataIndex: 'hasFaceData',
      hideInSearch: true,
      width: 80,
      render: (_, entity) => (
        <div style={{ backgroundColor: '#ccc', width: 40, height: 40, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
          {entity.hasFaceData ? <CameraFilled style={{ fontSize: 20 }} /> : <UserOutlined />}
        </div>
      ),
    },
    {
      title: '微信绑定状态',
      dataIndex: 'wechatStatus',
      hideInSearch: true,
      width: 100,
      render: (_, entity) => (
        <Tag color={entity.wechatStatus === '已绑定' ? 'default' : 'error'}>
          {entity.wechatStatus}
        </Tag>
      ),
    },
    {
      title: '班级',
      dataIndex: 'className',
      hideInSearch: true,
      width: 150,
      render: (dom) => <div style={{ whiteSpace: 'pre-wrap' }}>{dom || '-'}</div>
    },
    {
      title: '学管师',
      dataIndex: 'tutor',
      hideInSearch: true,
      width: 80,
    },
    {
      title: '在读课程数量',
      dataIndex: 'activeCourseCount',
      hideInSearch: true,
      width: 100,
      align: 'center',
    },
    {
      title: '总课时/天数',
      dataIndex: 'totalHours',
      hideInSearch: true,
      width: 100,
      align: 'center',
      render: (dom) => `${dom}课时`,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 180,
      fixed: 'right',
      render: (text, record) => [
        <a key="detail" style={{ color: '#ff4d4f' }}>详情</a>,
        <a key="renew" style={{ color: '#ff4d4f' }}>报名/续费</a>,
        <a key="delete" style={{ color: '#ff4d4f' }}>删除</a>,
      ],
    },
  ];

  return (
    <PageContainer
      header={{
        title: '学员管理',
        breadcrumb: {
          items: [
            { path: '', title: '首页' },
            { path: '', title: '学员管理' },
          ],
        },
      }}
      tabList={[
        { tab: '学员列表', key: 'list', closable: false },
        { tab: '报读情况', key: 'status' },
        { tab: '历史学员', key: 'history' },
      ]}
    >
      <ProTable<API.StudentListItem>
        headerTitle={
          <div style={{ fontSize: 12, color: '#ff4d4f' }}>
            微信服务号已绑定学员 80, 绑定率 84.21% <a style={{color: PRIMARY_COLOR}}>点击下载</a>
            <br />
            学员数量 95, 未报名 25
          </div>
        }
        actionRef={actionRef}
        rowKey="key"
        search={{
          labelWidth: 'auto',
          defaultCollapsed: false,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(), // 调整 搜索/重置 按钮顺序以匹配截图
          ],
        }}
        // 工具栏配置
        toolBarRender={() => [
          <Button key="add" type="primary" icon={<PlusOutlined />} style={{ background: '#ff4d4f', borderColor: '#ff4d4f' }}>
            新增学员
          </Button>,
          <Button key="import" style={{ color: '#ff4d4f', borderColor: '#ff4d4f', background: '#fff' }}>
            导入学员
          </Button>,
          <Button key="export" >
            导出学员
          </Button>,
          <Button key="template" >
            下载导入模板
          </Button>,
          <Button key="batchDel">
            批量删除
          </Button>,
          <Button key="batchOpt">
            批量操作 <DownOutlined />
          </Button>,
        ]}
        request={getStudentList}
        columns={columns}
        rowSelection={{
          onChange: (_, selectedRows) => {
            console.log('selectedRows', selectedRows);
          },
        }}
        pagination={{
          pageSize: 10,
        }}
        options={{
          setting: true,
          density: true,
          fullScreen: true,
          reload: true,
        }}
      />
    </PageContainer>
  );
};

export default StudentList;
