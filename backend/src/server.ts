import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { ZodError } from "zod";
import clientesRoutes from "./rotas/clientes.js";
import tecnicosRoutes from "./rotas/tecnicos.js";
import ordensRoutes from "./rotas/ordens.js";
import dashboardRoutes from "./rotas/dashboard.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("API OS Celular - Oficina de Conserto de Celulares");
});

app.use("/clientes", clientesRoutes);
app.use("/tecnicos", tecnicosRoutes);
app.use("/ordens", ordensRoutes);
app.use("/dashboard", dashboardRoutes);

// tratamento de erro central (validação do zod e erros do prisma)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ erro: "Dados inválidos", detalhes: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`) });
  }
  const codigo = (err as { code?: string })?.code;
  if (codigo === "P2025") return res.status(404).json({ erro: "Registro não encontrado" });
  if (codigo === "P2002") return res.status(409).json({ erro: "Já existe um registro com esse valor (campo único)" });
  if (codigo === "P2003") return res.status(409).json({ erro: "Registro está vinculado a outros dados e não pode ser removido" });
  console.error(err);
  res.status(500).json({ erro: "Erro interno no servidor" });
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
