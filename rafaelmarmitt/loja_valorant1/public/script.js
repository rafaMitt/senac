// Configurações do banco de dados
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'admin',
    database: 'loja_valorant1'
};

// Função para executar queries no banco de dados
async function executeQuery(query, params = []) {
    const mysql = require('mysql2/promise');
    let connection;
    
    try {
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(query, params);
        return rows;
    } catch (error) {
        console.error('Erro no banco de dados:', error);
        throw error;
    } finally {
        if (connection) await connection.end();
    }
}

// Função para carregar produtos do banco de dados
async function loadProducts() {
    try {
        const table = document.getElementById('productsTable').getElementsByTagName('tbody')[0];
        table.innerHTML = '';

        const products = await executeQuery('SELECT * FROM produtos');
        
        products.forEach(product => {
            const row = table.insertRow();
            row.innerHTML = `
                <td>${product.id}</td>
                <td>${product.nome}</td>
                <td>${product.ranque}</td>
                <td>${product.quantidade_skins}</td>
                <td class="price">R$ ${product.preco.toFixed(2)}</td>
                <td>
                    <button class="action-btn" onclick="editProduct(${product.id})">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20.71 7.04c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.37-.39-1.02-.39-1.41 0l-1.84 1.83 3.75 3.75M3 17.25V21h3.75L17.81 9.93l-3.75-3.75L3 17.25z"/></svg>
                        Editar
                    </button>
                    <button class="action-btn" onclick="deleteProduct(${product.id})">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M19 4h-3.5l-1-1h-5l-1 1H5v2h14M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12z"/></svg>
                        Excluir
                    </button>
                </td>
            `;
        });
    } catch (error) {
        alert('Erro ao carregar produtos');
    }
}

// Modifique suas funções para fazer chamadas à API
async function loadProducts() {
    try {
        const response = await fetch('http://localhost:3001/api/produtos');
        const products = await response.json();
        
        const table = document.getElementById('productsTable').getElementsByTagName('tbody')[0];
        table.innerHTML = '';
        
        // Restante do código para popular a tabela...
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

// Função para carregar usuários do banco de dados
async function loadUsers() {
    try {
        const table = document.getElementById('usersTable').getElementsByTagName('tbody')[0];
        table.innerHTML = '';

        const users = await executeQuery('SELECT id, nome, email, telefone FROM usuarios');
        
        users.forEach(user => {
            const row = table.insertRow();
            row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.nome}</td>
                <td>${user.email}</td>
                <td>${user.telefone}</td>
            `;
        });
    } catch (error) {
        alert('Erro ao carregar usuários');
    }
}

// Função para carregar pedidos do banco de dados
async function loadOrders() {
    try {
        const table = document.getElementById('ordersTable').getElementsByTagName('tbody')[0];
        table.innerHTML = '';

        const orders = await executeQuery(`
            SELECT p.id, u.nome as usuario_nome, p.data_pedido, p.status 
            FROM pedidos p
            JOIN usuarios u ON p.usuario_id = u.id
            ORDER BY p.data_pedido DESC
        `);
        
        orders.forEach(order => {
            const date = new Date(order.data_pedido);
            const formattedDate = date.toLocaleDateString('pt-BR');
            
            const row = table.insertRow();
            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.usuario_nome}</td>
                <td>${formattedDate}</td>
                <td class="status-${order.status}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </td>
                <td>
                    <button class="action-btn" onclick="viewOrderDetails(${order.id})">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 9a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3m0 8a5 5 0 0 1-5-5 5 5 0 0 1 5-5 5 5 0 0 1 5 5 5 5 0 0 1-5 5m0-12.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5z"/></svg>
                        Detalhes
                    </button>
                </td>
            `;
        });
    } catch (error) {
        alert('Erro ao carregar pedidos');
    }
}

// Função para carregar usuários no formulário de pedido
async function loadUsersForOrder() {
    try {
        const select = document.getElementById('orderUser');
        select.innerHTML = '<option value="">Selecione um usuário</option>';

        const users = await executeQuery('SELECT id, nome FROM usuarios ORDER BY nome');
        
        users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = user.nome;
            select.appendChild(option);
        });
    } catch (error) {
        alert('Erro ao carregar usuários para pedido');
    }
}

// Função para carregar produtos no formulário de pedido
async function loadProductsForOrder() {
    try {
        const container = document.getElementById('orderProducts');
        container.innerHTML = '';

        const products = await executeQuery('SELECT id, nome, preco FROM produtos ORDER BY nome');
        
        products.forEach(product => {
            const div = document.createElement('div');
            div.style.marginBottom = '10px';
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.gap = '10px';
            div.innerHTML = `
                <input type="checkbox" id="product_${product.id}" value="${product.id}">
                <label for="product_${product.id}" style="margin-bottom: 0; flex-grow: 1;">${product.nome} (R$${product.preco.toFixed(2)})</label>
                <input type="number" id="qty_${product.id}" min="1" value="1" style="width: 80px;">
            `;
            container.appendChild(div);
        });
    } catch (error) {
        alert('Erro ao carregar produtos para pedido');
    }
}

// Função para adicionar produto no banco de dados
async function addProduct() {
    try {
        const product = {
            nome: document.getElementById('productName').value,
            descricao: document.getElementById('productDesc').value,
            ranque: document.getElementById('productRanque').value,
            quantidade_skins: parseInt(document.getElementById('productSkins').value),
            preco: parseFloat(document.getElementById('productPrice').value)
        };

        if (!product.nome || !product.preco) {
            alert('Preencha todos os campos obrigatórios!');
            return;
        }

        await executeQuery(
            'INSERT INTO produtos (nome, descricao, ranque, quantidade_skins, preco) VALUES (?, ?, ?, ?, ?)',
            [product.nome, product.descricao, product.ranque, product.quantidade_skins, product.preco]
        );

        alert('Conta adicionada com sucesso!');
        document.getElementById('productForm').reset();
        loadProducts();
        openTab('products'); 
    } catch (error) {
        alert('Erro ao adicionar produto');
    }
}

// Função para adicionar usuário no banco de dados
async function addUser() {
    try {
        const user = {
            nome: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            senha: document.getElementById('userPassword').value,
            endereco: document.getElementById('userAddress').value,
            telefone: document.getElementById('userPhone').value
        };

        if (!user.nome || !user.email || !user.senha) {
            alert('Preencha todos os campos obrigatórios!');
            return;
        }

        // Verifica se o email já existe
        const existingUser = await executeQuery('SELECT id FROM usuarios WHERE email = ?', [user.email]);
        if (existingUser.length > 0) {
            alert('Este email já está cadastrado!');
            return;
        }

        // Hash da senha (simulado - em produção usar bcrypt)
        const senhaHash = 'hashed_' + user.senha;

        await executeQuery(
            'INSERT INTO usuarios (nome, email, senha, endereco, telefone) VALUES (?, ?, ?, ?, ?)',
            [user.nome, user.email, senhaHash, user.endereco, user.telefone]
        );

        alert('Usuário adicionado com sucesso!');
        document.getElementById('userForm').reset();
        loadUsers();
        openTab('users');
    } catch (error) {
        alert('Erro ao adicionar usuário');
    }
}

// Função para adicionar pedido no banco de dados
async function addOrder() {
    try {
        const userId = parseInt(document.getElementById('orderUser').value);
        const status = document.getElementById('orderStatus').value;

        if (!userId) {
            alert('Selecione um usuário!');
            return;
        }

        // Obtém os produtos selecionados
        const products = [];
        document.querySelectorAll('#orderProducts input[type="checkbox"]:checked').forEach(checkbox => {
            const productId = parseInt(checkbox.value);
            const quantity = parseInt(document.getElementById(`qty_${productId}`).value);
            products.push({ productId, quantity });
        });

        if (products.length === 0) {
            alert('Selecione pelo menos uma conta!');
            return;
        }

        // Inicia uma transação
        const connection = await mysql.createConnection(dbConfig);
        await connection.beginTransaction();

        try {
            // Insere o pedido
            const [result] = await connection.execute(
                'INSERT INTO pedidos (usuario_id, data_pedido, status) VALUES (?, CURDATE(), ?)',
                [userId, status]
            );
            const orderId = result.insertId;

            // Insere os produtos do pedido
            for (const p of products) {
                await connection.execute(
                    'INSERT INTO pedido_produtos (pedido_id, produto_id, quantidade) VALUES (?, ?, ?)',
                    [orderId, p.productId, p.quantity]
                );
            }

            await connection.commit();
            alert(`Pedido #${orderId} realizado com sucesso!`);
            
            document.getElementById('orderForm').reset();
            loadOrders();
            openTab('orders');
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            await connection.end();
        }
    } catch (error) {
        alert('Erro ao adicionar pedido');
    }
}

// Função para editar produto no banco de dados
async function editProduct(id) {
    try {
        const [product] = await executeQuery('SELECT nome FROM produtos WHERE id = ?', [id]);
        if (!product) {
            alert('Conta não encontrada!');
            return;
        }

        const newName = prompt("Digite o novo nome da conta:", product.nome);
        if (newName && newName !== product.nome) {
            await executeQuery('UPDATE produtos SET nome = ? WHERE id = ?', [newName, id]);
            loadProducts();
            alert('Conta atualizada com sucesso!');
        }
    } catch (error) {
        alert('Erro ao editar produto');
    }
}

// Função para excluir produto do banco de dados
async function deleteProduct(id) {
    try {
        if (!confirm('Tem certeza que deseja excluir esta conta?')) {
            return;
        }

        // Verifica se o produto está em algum pedido
        const [result] = await executeQuery('SELECT 1 FROM pedido_produtos WHERE produto_id = ? LIMIT 1', [id]);
        if (result) {
            alert('Esta conta está associada a pedidos e não pode ser excluída!');
            return;
        }

        await executeQuery('DELETE FROM produtos WHERE id = ?', [id]);
        loadProducts();
        alert('Conta excluída com sucesso!');
    } catch (error) {
        alert('Erro ao excluir produto');
    }
}

// Função para visualizar detalhes do pedido
async function viewOrderDetails(id) {
    try {
        // Obtém informações básicas do pedido
        const [order] = await executeQuery(`
            SELECT p.id, u.nome as usuario_nome, p.data_pedido, p.status 
            FROM pedidos p
            JOIN usuarios u ON p.usuario_id = u.id
            WHERE p.id = ?
        `, [id]);

        if (!order) {
            alert('Pedido não encontrado!');
            return;
        }

        // Obtém os produtos do pedido
        const products = await executeQuery(`
            SELECT pr.id, pr.nome, pr.preco, pp.quantidade
            FROM pedido_produtos pp
            JOIN produtos pr ON pp.produto_id = pr.id
            WHERE pp.pedido_id = ?
        `, [id]);

        let message = `Pedido #${order.id}\n`;
        message += `Usuário: ${order.usuario_nome}\n`;
        message += `Data: ${new Date(order.data_pedido).toLocaleDateString('pt-BR')}\n`;
        message += `Status: ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}\n\n`;
        message += `Contas incluídas:\n`;

        // Adiciona cada produto com sua quantidade
        let total = 0;
        products.forEach(p => {
            const subtotal = p.preco * p.quantidade;
            message += `- ${p.nome} (${p.quantidade}x) - R$ ${subtotal.toFixed(2)}\n`;
            total += subtotal;
        });

        message += `\nTotal: R$ ${total.toFixed(2)}`;
        alert(message);
    } catch (error) {
        alert('Erro ao carregar detalhes do pedido');
    }
}

// Inicializa a aplicação quando a página carrega
window.onload = function() {
    loadProducts();
};