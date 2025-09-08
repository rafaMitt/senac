const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Middlewares
app.use(bodyParser.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public'))); // Serve arquivos estáticos

// Configuração do banco de dados
const dbConfig = {
    host: 'localhost',
    user: 'root', // altere conforme seu usuário MySQL
    password: '', // altere conforme sua senha MySQL
    database: 'loja_valorant'
};

// Rota principal que serve o index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Routes
app.get('/api/produtos', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT * FROM produtos');
        res.json(rows);
        connection.end();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Adicione outras rotas API conforme necessário

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});