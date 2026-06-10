const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 读取数据
function readData() {
    try {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(raw);
    } catch (e) {
        return { checks: {} };
    }
}

// 写入数据
function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// 获取某周打卡数据
app.get('/api/checks', (req, res) => {
    const { weekStart } = req.query;
    if (!weekStart) {
        return res.status(400).json({ error: 'weekStart is required' });
    }
    const data = readData();
    const weekData = {};
    const prefix = weekStart + '_';
    Object.keys(data.checks).forEach(key => {
        if (key.startsWith(prefix)) {
            weekData[key] = data.checks[key];
        }
    });
    res.json({ checks: weekData });
});

// 切换单个打卡状态
app.post('/api/check', (req, res) => {
    const { key } = req.body;
    if (!key) {
        return res.status(400).json({ error: 'key is required' });
    }
    const data = readData();
    if (data.checks[key]) {
        delete data.checks[key];
    } else {
        data.checks[key] = true;
    }
    writeData(data);
    res.json({ checked: !!data.checks[key] });
});

// 重置某周
app.post('/api/reset', (req, res) => {
    const { weekStart } = req.body;
    if (!weekStart) {
        return res.status(400).json({ error: 'weekStart is required' });
    }
    const data = readData();
    const prefix = weekStart + '_';
    Object.keys(data.checks).forEach(key => {
        if (key.startsWith(prefix)) {
            delete data.checks[key];
        }
    });
    writeData(data);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`清洁值日表服务已启动: http://localhost:${PORT}`);
});
