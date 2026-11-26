# OS Celular — Controle de Ordens de Serviço de Oficina de Conserto de Celulares

Trabalho #3 — Programação Full Stack (Prof. Edécio Fernando Iepsen) — UniSenac Pelotas
Aluna: Julia Alsina

Aplicação full stack feita com apoio de IA (Claude, da Anthropic) para controlar as ordens de serviço (OS) de uma assistência técnica de celulares.

## Tecnologias
- **Back-end:** Node.js + Express 5 + TypeScript + Prisma 7 + PostgreSQL + Zod (validação)
- **Front-end:** React 19 + Vite + TypeScript + Tailwind CSS 4 + React Router

## Funcionalidades
- Painel com OS em andamento, OS atrasadas, entregues no mês e faturamento do mês
- Cadastro de clientes (com busca por nome/telefone) e técnicos (ativar/desativar)
- Abertura, edição e exclusão de OS (aparelho, IMEI, defeito, diagnóstico, orçamento, previsão)
- Fluxo de status com regras: Aberta → Em análise → Aguardando aprovação → Em conserto → Pronta → Entregue (ou Cancelada)
  - não deixa pular etapas
  - não deixa enviar para aprovação sem valor de orçamento
  - cada troca de status fica gravada no histórico (com observação)
- Listagem de OS com filtro por status e busca por nº, cliente, marca ou modelo; destaque das atrasadas

## Modelo de dados
`clientes` 1—N `ordens_servico` N—1 `tecnicos` · `ordens_servico` 1—N `historico_status`

## Como rodar
### Back-end
```bash
cd backend
npm install
cp .env.example .env        # ajustar DATABASE_URL do teu PostgreSQL (local ou Neon)
npx prisma db push          # cria as tabelas
npx prisma generate         # gera o client em src/generated/prisma
npm run seed                # (opcional) dados de exemplo
npm run dev                 # http://localhost:3000
```

### Front-end
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm run dev                 # http://localhost:5173
```

## Rotas da API
| Método | Rota | Descrição |
|---|---|---|
| GET | /dashboard | Resumo do painel |
| GET/POST | /clientes | Lista (?busca=) / cria |
| GET/PUT/DELETE | /clientes/:id | Detalhe / altera / exclui |
| GET/POST | /tecnicos | Lista / cria |
| PUT/DELETE | /tecnicos/:id | Altera / exclui |
| GET/POST | /ordens | Lista (?status=&busca=) / abre OS |
| GET/PUT/DELETE | /ordens/:id | Detalhe com histórico / altera / exclui |
| PATCH | /ordens/:id/status | Avança o status (valida transição + grava histórico) |
