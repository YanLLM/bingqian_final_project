require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express(); //backend object - 后端服务器管理对象 app
const PORT = process.env.PORT || 3000;

// 1. middle 中间件配置
app.use(cors());          // 允许前端跨域访问
app.use(express.json());  // 解析前端发来的 JSON 请求体

// 2. 连接 MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB connection error:', err));

//test data 3. 定义数据模型（对齐你当前的 Atlas 文档结构）
const deliverySchema = new mongoose.Schema({
  clientName: { type: String, required: true },
  projectName: { type: String, required: true },
  status: { type: String, default: 'On Track' },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  contractValue: { type: Number, default: 0 },
  slaCompliant: { type: Boolean, default: true },
  tags: [String],
  owner: {
    name: String,
    region: String
  },
  targetGoLive: Date
}, { collection: 'deliveries' }); 

const Delivery = mongoose.model('Delivery', deliverySchema); 
// manage the deliveries collection in MongoDB Atlas

// 辅助函数：根据进度和 SLA 自动计算项目状态
function calculateStatus(progress, slaCompliant) {
  if (progress >= 100) return 'Completed';
  if (slaCompliant === false) return 'At Risk';
  return 'On Track';
}

// 4. 核心 REST API 路由

// [GET] /api -返回所有交付记录
app.get('/api', async (req, res) => {
  try {
    const items = await Delivery.find();
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

// [POST] /api/deliveries - 新增一条客户交付记录
app.post('/api/deliveries', async (req, res) => {
  try {
    const data = req.body; // get front data 从请求体中获取数据
    data.status = calculateStatus(data.progress ?? 0, data.slaCompliant ?? true); 
    //no date return 0 
    const newItem = new Delivery(data);
    const saved = await newItem.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// [PATCH] /api/deliveries/:id - 更新进度或 SLA，并自动重算 status
app.patch('/api/deliveries/:id', async (req, res) => {
  try {
    const existing = await Delivery.findById(req.params.id);// find the record by ID获取url里面的id
    if (!existing) return res.status(404).json({ error: 'Record not found' });

    const newProgress = req.body.progress !== undefined ? req.body.progress : existing.progress;//三元运算符条件 ? 条件成立时的结果 : 条件不成立时的结果
    const newSla = req.body.slaCompliant !== undefined ? req.body.slaCompliant : existing.slaCompliant;

    const updates = {
      ...req.body,//展开运算符（Spread Operator）将参数拆开
      status: calculateStatus(newProgress, newSla)
    };

    const updated = await Delivery.findByIdAndUpdate(req.params.id, updates, { new: true });//更新数据库
    res.status(200).json(updated);//前端返回更新后的数据
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// [DELETE] /api/deliveries/:id - 删除记录
app.delete('/api/deliveries/:id', async (req, res) => {
  try { //尝试执行代码
    const deleted = await Delivery.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Record not found' });
    res.status(200).json({ message: 'Deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 5. 启动服务器
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
