const express = require('express');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:4200';

// Middlewares
app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

// Rota de teste inicial para o carrinho / API
app.get('/api/status', (req, res) => {
    res.json({ mensagem: 'Backend em Node.js do Acervo-Manager a funcionar com sucesso!' });
});

// Iniciar o servidor
app.listen(PORT, () => {
    console.log(`Servidor a correr em http://localhost:${PORT}`);
});
