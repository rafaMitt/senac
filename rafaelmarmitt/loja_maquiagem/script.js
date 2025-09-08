document.addEventListener('DOMContentLoaded', function() {
    const API_URL = 'http://localhost:3000/api';

    // Funções auxiliares
    async function fetchData(url, options = {}) {
        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar dados:', error);
            return null;
        }
    }

    // Renderização de produtos
    async function renderizarProdutosDestaque() {
        const produtos = await fetchData(`${API_URL}/produtos`);
        if (produtos) {
            const container = document.getElementById('destaques');
            produtos.slice(0, 4).forEach(produto => {
                container.appendChild(criarCardProduto(produto));
            });
        }
    }

    async function renderizarTodosProdutos() {
        const produtos = await fetchData(`${API_URL}/produtos`);
        if (produtos) {
            const container = document.getElementById('produtos');
            container.innerHTML = '';
            produtos.forEach(produto => {
                container.appendChild(criarCardProduto(produto));
            });
        }
    }

    function criarCardProduto(produto) {
        const card = document.createElement('div');
        card.className = 'produto-card';

        const imagem = document.createElement('div');
        imagem.className = 'produto-imagem';
        imagem.innerHTML = `<img src="images/${produto.imagem || 'placeholder.jpg'}" alt="${produto.nome}">`;

        const info = document.createElement('div');
        info.className = 'produto-info';
        info.innerHTML = `
            <h3>${produto.nome}</h3>
            <p>${produto.descricao}</p>
            <p class="produto-preco">R$ ${produto.preco.toFixed(2)}</p>
            <button class="adicionar-carrinho" data-id="${produto.id}">Adicionar ao Carrinho</button>
        `;

        card.appendChild(imagem);
        card.appendChild(info);

        const btn = card.querySelector('.adicionar-carrinho');
        btn.addEventListener('click', () => adicionarAoCarrinho(produto.id));

        return card;
    }

    // Carrinho
    function adicionarAoCarrinho(idProduto) {
        fetch(`${API_URL}/produtos/${idProduto}`)
            .then(response => response.json())
            .then(produto => {
                let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
                
                const itemExistente = carrinho.find(item => item.id === idProduto);
                if (itemExistente) {
                    itemExistente.quantidade += 1;
                } else {
                    carrinho.push({
                        id: produto.id,
                        nome: produto.nome,
                        preco: produto.preco,
                        quantidade: 1
                    });
                }
                
                localStorage.setItem('carrinho', JSON.stringify(carrinho));
                alert('Produto adicionado ao carrinho!');
            })
            .catch(error => console.error('Erro ao buscar produto:', error));
    }

    async function carregarCarrinho() {
        const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        const tbody = document.getElementById('itensCarrinho');
        let total = 0;

        tbody.innerHTML = '';
        
        for (const item of carrinho) {
            const produto = await fetchData(`${API_URL}/produtos/${item.id}`);
            if (produto) {
                const subtotal = produto.preco * item.quantidade;
                total += subtotal;
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${produto.nome}</td>
                    <td>R$ ${produto.preco.toFixed(2)}</td>
                    <td>${item.quantidade}</td>
                    <td>R$ ${subtotal.toFixed(2)}</td>
                `;
                
                tbody.appendChild(tr);
            }
        }
        
        document.getElementById('totalCarrinho').textContent = `R$ ${total.toFixed(2)}`;
        return { itens: carrinho, total };
    }

    async function finalizarCompra() {
        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        if (!usuario) {
            alert('Você precisa estar logado para finalizar a compra!');
            window.location.href = 'login.html';
            return;
        }

        const carrinho = await carregarCarrinho();
        if (carrinho.itens.length === 0) {
            alert('Seu carrinho está vazio!');
            return;
        }

        const itensPedido = carrinho.itens.map(item => ({
            id: item.id,
            quantidade: item.quantidade,
            preco: item.preco
        }));

        try {
            const response = await fetch(`${API_URL}/pedidos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    usuario_id: usuario.id,
                    total: carrinho.total,
                    itens: itensPedido
                })
            });

            if (response.ok) {
                alert('Compra finalizada com sucesso!');
                localStorage.removeItem('carrinho');
                carregarCarrinho();
            } else {
                throw new Error('Erro ao finalizar compra');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao finalizar compra');
        }
    }

    // Usuários
    async function cadastrarUsuario(e) {
        e.preventDefault();
        
        const usuario = {
            nome: document.getElementById('nome').value,
            usuario: document.getElementById('usuario').value,
            email: document.getElementById('email').value,
            cpf: document.getElementById('cpf').value,
            senha: document.getElementById('senha').value
        };

        try {
            const response = await fetch(`${API_URL}/usuarios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(usuario)
            });

            if (response.ok) {
                alert('Cadastro realizado com sucesso!');
                window.location.href = 'login.html';
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Erro ao cadastrar');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert(error.message);
        }
    }

    async function fazerLogin(e) {
        e.preventDefault();
        
        const credenciais = {
            usuario: document.getElementById('loginUsuario').value,
            senha: document.getElementById('loginSenha').value
        };

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credenciais)
            });

            if (response.ok) {
                const usuario = await response.json();
                localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
                alert('Login realizado com sucesso!');
                window.location.href = 'index.html';
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Erro ao fazer login');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert(error.message);
        }
    }

    // Inicialização
    if (document.getElementById('destaques')) {
        renderizarProdutosDestaque();
    }

    if (document.getElementById('produtos')) {
        renderizarTodosProdutos();
    }

    if (document.getElementById('formCadastro')) {
        document.getElementById('formCadastro').addEventListener('submit', cadastrarUsuario);
    }

    if (document.getElementById('formLogin')) {
        document.getElementById('formLogin').addEventListener('submit', fazerLogin);
    }

    if (document.getElementById('finalizarCompra')) {
        document.getElementById('finalizarCompra').addEventListener('click', finalizarCompra);
    }

    if (document.getElementById('itensCarrinho')) {
        carregarCarrinho();
    }
});