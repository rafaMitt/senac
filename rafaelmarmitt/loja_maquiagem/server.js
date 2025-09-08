const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Configuração da conexão com o MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'amin',
    database: 'loja_maquiagem',
    port: 3307
});
connection.connect(err => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('Conectado ao MySQL');
});

// Rotas da API

// Usuários
app.post('/api/usuarios', (req, res) => {
    const { nome, usuario, email, cpf, senha } = req.body;
    const query = 'INSERT INTO usuarios (nome, usuario, email, cpf, senha) VALUES (?, ?, ?, ?, ?)';
    
    connection.query(query, [nome, usuario, email, cpf, senha], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao cadastrar usuário' });
        }
        res.status(201).json({ id: result.insertId });
    });
});

app.get('/api/usuarios', (req, res) => {
    connection.query('SELECT * FROM usuarios', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao buscar usuários' });
        }
        res.json(results);
    });
});

app.post('/api/login', (req, res) => {
    const { usuario, senha } = req.body;
    const query = 'SELECT * FROM usuarios WHERE usuario = ? AND senha = ?';
    
    connection.query(query, [usuario, senha], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao fazer login' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Usuário ou senha incorretos' });
        }
        res.json(results[0]);
    });
});

// Produtos
app.post('/api/produtos', (req, res) => {
    const { nome, descricao, preco, estoque, categoria_id, imagem } = req.body;
    const query = 'INSERT INTO produtos (nome, descricao, preco, estoque, categoria_id, imagem) VALUES (?, ?, ?, ?, ?, ?)';
    
    connection.query(query, [nome, descricao, preco, estoque, categoria_id, imagem], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao cadastrar produto' });
        }
        res.status(201).json({ id: result.insertId });
    });
});

app.get('/api/produtos', (req, res) => {
    connection.query('SELECT * FROM produtos', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao buscar produtos' });
        }
        res.json(results);
    });
});

// Pedidos
app.post('/api/pedidos', (req, res) => {
    const { usuario_id, total, itens } = req.body;
    const queryPedido = 'INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)';
    
    connection.beginTransaction(err => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao iniciar transação' });
        }
        
        connection.query(queryPedido, [usuario_id, total], (err, result) => {
            if (err) {
                return connection.rollback(() => {
                    console.error(err);
                    res.status(500).json({ error: 'Erro ao criar pedido' });
                });
            }
            
            const pedido_id = result.insertId;
            const queryItens = 'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES ?';
            const valoresItens = itens.map(item => [pedido_id, item.id, item.quantidade, item.preco]);
            
            connection.query(queryItens, [valoresItens], (err) => {
                if (err) {
                    return connection.rollback(() => {
                        console.error(err);
                        res.status(500).json({ error: 'Erro ao adicionar itens ao pedido' });
                    });
                }
                
                connection.commit(err => {
                    if (err) {
                        return connection.rollback(() => {
                            console.error(err);
                            res.status(500).json({ error: 'Erro ao confirmar pedido' });
                        });
                    }
                    
                    res.status(201).json({ id: pedido_id });
                });
            });
        });
    });
});

app.get('/api/pedidos/:usuario_id', (req, res) => {
    const { usuario_id } = req.params;
    const query = `
        SELECT p.*, ip.*, pr.nome as produto_nome 
        FROM pedidos p
        JOIN itens_pedido ip ON p.id = ip.pedido_id
        JOIN produtos pr ON ip.produto_id = pr.id
        WHERE p.usuario_id = ?
        ORDER BY p.data_pedido DESC
    `;
    
    connection.query(query, [usuario_id], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao buscar pedidos' });
        }
        
        const pedidos = {};
        results.forEach(row => {
            if (!pedidos[row.pedido_id]) {
                pedidos[row.pedido_id] = {
                    id: row.pedido_id,
                    data_pedido: row.data_pedido,
                    status: row.status,
                    total: row.total,
                    itens: []
                };
            }
            pedidos[row.pedido_id].itens.push({
                produto_id: row.produto_id,
                produto_nome: row.produto_nome,
                quantidade: row.quantidade,
                preco_unitario: row.preco_unitario
            });
        });
        
        res.json(Object.values(pedidos));
    });
});

// Categorias
app.get('/api/categorias', (req, res) => {
    connection.query('SELECT * FROM categorias', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro ao buscar categorias' });
        }
        res.json(results);
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta https://${PORT}`);
});