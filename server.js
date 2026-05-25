const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors()); // 프론트엔드와 통신 허용
app.use(express.json());
app.use(express.static('public')); 

app.get('/prayers', (req, res) => {
    const path = require('path');
    res.sendFile(path.join(__dirname, 'public', 'prayers.html'));
});

// Neon DB 연결 풀 설정
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// 1. 기도제목 전체 조회 API (과거 데이터 불러오기)
app.get('/api/prayers', async (req, res) => {
  try {
    // 최근 50개만 가져와서 등록 순(오름차순)으로 정렬하여 바닥부터 쌓이게 함
    const result = await pool.query('SELECT name, prayer FROM prayers ORDER BY id DESC LIMIT 50');
    res.json(result.rows.reverse()); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '데이터베이스 조회 실패' });
  }
});

// 2. 기도제목 추가 API (DB에 저장)
app.post('/api/prayers', async (req, res) => {
  const { name, prayer } = req.body;
  if (!name || !prayer) {
    return res.status(400).json({ error: '이름과 기도제목을 모두 입력해주세요.' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO prayers (name, prayer) VALUES ($1, $2) RETURNING *',
      [name, prayer]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '데이터베이스 저장 실패' });
  }
});

// const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`서버가 포트 ${port}에서 실행 중입니다.`);
});