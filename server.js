require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 2000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Явно указываем MIME-типы для статических файлов
express.static.mime.define({
    'text/css': ['css'],
    'application/javascript': ['js']
});

// Настройки базы данных
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'school_2072_it_vertical',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Создаём пул соединений
const pool = mysql.createPool(dbConfig);

// Тест подключения к БД
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Успешное подключение к базе данных MySQL');
        connection.release();
    } catch (error) {
        console.error('❌ Ошибка подключения к базе данных:', error);
    }
})();

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API: Получить конкурсные списки
app.get('/api/konkurs', async (req, res) => {
    try {
        const { lastName, mathMin, funcMin, achievementsMin, sortBy, order } = req.query;

        let query = `
            SELECT 
                id,
                familia,
                matematika,
                funkcionalnaya_gramotnost,
                individualnie_dostizheniya,
                itogoviy_ball,
                data_dobavleniya
            FROM konkurs_7_class
            WHERE 1=1
        `;

        const params = [];

        if (lastName) {
            query += ' AND LOWER(familia) LIKE LOWER(?)';
            params.push(`%${lastName}%`);
        }

        if (mathMin && !isNaN(mathMin)) {
            query += ' AND matematika >= ?';
            params.push(parseInt(mathMin));
        }

        if (funcMin && !isNaN(funcMin)) {
            query += ' AND funkcionalnaya_gramotnost >= ?';
            params.push(parseInt(funcMin));
        }

        if (achievementsMin && !isNaN(achievementsMin)) {
            query += ' AND individualnie_dostizheniya >= ?';
            params.push(parseInt(achievementsMin));
        }

        const sortColumns = {
            '0': 'id',
            '1': 'familia',
            '2': 'matematika',
            '3': 'funkcionalnaya_gramotnost',
            '4': 'individualnie_dostizheniya',
            '5': 'itogoviy_ball'
        };

        if (sortBy && sortColumns[sortBy]) {
            const sortOrder = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
            query += ` ORDER BY ${sortColumns[sortBy]} ${sortOrder}`;
        } else {
            query += ' ORDER BY itogoviy_ball DESC';
        }

        const [rows] = await pool.execute(query, params);
        
        console.log(`📊 API /api/konkurs: найдено ${rows.length} записей`);

        res.json({
            success: true,
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.error('❌ Ошибка при получении данных:', error);
        res.status(500).json({
            success: false,
            error: 'Ошибка сервера при получении данных'
        });
    }
});

// API: Получить статистику
app.get('/api/statistics', async (req, res) => {
    try {
        const query = `
            SELECT 
                COUNT(*) as total,
                AVG(itogoviy_ball) as avg_ball,
                MAX(itogoviy_ball) as max_ball,
                MIN(itogoviy_ball) as min_ball,
                AVG(matematika) as avg_math,
                AVG(funkcionalnaya_gramotnost) as avg_func
            FROM konkurs_7_class
        `;

        const [rows] = await pool.execute(query);
        res.json({ success: true, data: rows[0] });

    } catch (error) {
        console.error('❌ Ошибка при получении статистики:', error);
        res.status(500).json({
            success: false,
            error: 'Ошибка сервера при получении статистики'
        });
    }
});

// Проверка подключения к БД
app.get('/api/check-db', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT COUNT(*) as count FROM konkurs_7_class');
        res.json({ 
            success: true, 
            count: rows[0].count,
            message: `✅ В базе ${rows[0].count} записей`
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message,
            message: '❌ Ошибка подключения к таблице konkurs_7_class'
        });
    }
});

// Тестовый эндпоинт
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '✅ Сервер работает!', 
        timestamp: new Date(),
        endpoints: ['/api/konkurs', '/api/statistics', '/api/check-db']
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`\n🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📊 API конкурсных списков: http://localhost:${PORT}/api/konkurs`);
    console.log(`📈 API статистики: http://localhost:${PORT}/api/statistics`);
    console.log(`🔍 Проверка БД: http://localhost:${PORT}/api/check-db`);
    console.log(`🧪 Тест API: http://localhost:${PORT}/api/test`);
});