import { Request, Response } from 'express';

// 模拟生成一些数据
const genStudentList = (current: number, pageSize: number) => {
  const tableListDataSource: any[] = [];

  for (let i = 0; i < pageSize; i += 1) {
    const index = (current - 1) * 10 + i;
    tableListDataSource.push({
      id: `${index}`,
      key: `${index}`,
      campusName: '精英体育',
      name: ['这里', '尧尧', '吴子曰', '紫悠', '欣琪'][i % 5] || `学员${index}`,
      gender: i % 2 === 0 ? '男' : '女',
      phone: `137${Math.floor(Math.random() * 100000000)}`,
      birthday: '2015-05-01',
      hasFaceData: true,
      wechatStatus: i === 3 ? '未绑定' : '已绑定',
      className: i % 3 === 0 ? '周一基础班 (梁17)' : '周六基础班 (纪10)',
      tutor: '未分配',
      activeCourseCount: i === 3 ? 0 : 1,
      totalHours: i === 1 ? 0 : 36,
    });
  }
  tableListDataSource.reverse();
  return tableListDataSource;
};

export default {
  'GET /api/student/list': (req: Request, res: Response) => {
    const { current = 1, pageSize = 20 } = req.query;
    const dataSource = genStudentList(Number(current), Number(pageSize));

    const result = {
      data: dataSource,
      total: 95, // 对应截图中 "学员数量95"
      success: true,
      pageSize: Number(pageSize),
      current: Number(current),
    };

    res.json(result);
  },
};
