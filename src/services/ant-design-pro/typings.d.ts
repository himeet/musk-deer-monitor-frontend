// @ts-ignore
/* eslint-disable */

declare namespace API {
  type CurrentUser = {
    name?: string;
    avatar?: string;
    userid?: string;
    email?: string;
    signature?: string;
    title?: string;
    group?: string;
    tags?: { key?: string; label?: string }[];
    notifyCount?: number;
    unreadCount?: number;
    country?: string;
    access?: string;
    geographic?: {
      province?: { label?: string; key?: string };
      city?: { label?: string; key?: string };
    };
    address?: string;
    phone?: string;
  };

  type LoginResult = {
    status?: string;
    type?: string;
    currentAuthority?: string;
  };

  type PageParams = {
    current?: number;
    pageSize?: number;
  };

  type RuleListItem = {
    key?: number;
    disabled?: boolean;
    href?: string;
    avatar?: string;
    name?: string;
    owner?: string;
    desc?: string;
    callNo?: number;
    status?: number;
    updatedAt?: string;
    createdAt?: string;
    progress?: number;
  };

  type RuleList = {
    data?: RuleListItem[];
    /** 列表的内容总数 */
    total?: number;
    success?: boolean;
  };

  type FakeCaptcha = {
    code?: number;
    status?: string;
  };

  type LoginParams = {
    username?: string;
    password?: string;
    autoLogin?: boolean;
    type?: string;
  };

  type ErrorResponse = {
    /** 业务约定的错误码 */
    errorCode: string;
    /** 业务上的错误信息 */
    errorMessage?: string;
    /** 业务上的请求是否成功 */
    success?: boolean;
  };

  type NoticeIconList = {
    data?: NoticeIconItem[];
    /** 列表的内容总数 */
    total?: number;
    success?: boolean;
  };

  type NoticeIconItemType = 'notification' | 'message' | 'event';

  type NoticeIconItem = {
    id?: string;
    extra?: string;
    key?: string;
    read?: boolean;
    avatar?: string;
    title?: string;
    status?: string;
    datetime?: string;
    description?: string;
    type?: NoticeIconItemType;
  };

  // 组团监控相关类型
  type AlarmVideo = {
    videoId?: string;
    videoTitle?: string;
    videoTimestamp?: string;
    duration?: string;
    videoUrl?: string;
    alarmType?: string;
  };

  type Pen = {
    penId?: string;
    penName?: string;
    penDescription?: string;
    muskDeer?: string;
    cameraLiveAddr?: string;
    hasAlarm?: boolean;
    alarmVideos?: AlarmVideo[];
  };

  type Group = {
    groupId?: string;
    groupName?: string;
    groupDescription?: string;
    penCount?: number;
    hasAlarm?: boolean;
    pens?: Pen[];
  };

  type GroupMonitorList = Group[];

  // API响应格式
  type ApiResponse<T = any> = {
    code: string;
    message: string;
    data: T;
  };

  // 组团监控数据响应格式
  type GroupMonitorData = {
    groups: Group[];
  };

  type GroupMonitorResponse = ApiResponse<GroupMonitorData>;

  /**
   * 学员列表项数据模型
   */
  type StudentListItem = {
    id: string;
    key: string;
    campusName: string; // 校区名称
    name: string;       // 姓名
    gender: '男' | '女'; // 性别
    phone: string;      // 手机号
    birthday: string;   // 生日
    hasFaceData: boolean; // 人脸录入状态
    wechatStatus: '已绑定' | '未绑定'; // 微信绑定状态
    className?: string; // 班级 (可能为空)
    tutor?: string;     // 学管师
    activeCourseCount: number; // 在读课程数量
    totalHours: number; // 总课时/天数
  };

  /**
   * 学员列表接口返回结果
   */
  type StudentListParams = {
    pageSize?: number;
    current?: number;
    filter?: Record<string, any>;
    sorter?: Record<string, any>;
  };

  type StudentListResult = {
    data: StudentListItem[];
    total: number;
    success: boolean;
  };
}
