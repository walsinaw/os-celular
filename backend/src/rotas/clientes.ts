import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";

const router = Router();

const clienteSchema = z.object({
  nome: z.string().min(3, "Nome deve ter no mínimo 3 caracteres").max(80),
  telefone: z.string().min(8, "Telefone inválido").max(20),
  email: z.email("E-mail inválido").optional().or(z.literal("")).transform((v) => v || null),
  cpf: z.string().max(14).optional().or(z.literal("")).transform((v) => v || null),
});

router.get("/", async (req, res) => {
  const busca = String(req.query.busca ?? "");
  const clientes = await prisma.cliente.findMany({
    where: busca
      ? { OR: [{ nome: { contains: busca, mode: "insensitive" } }, { telefone: { contains: busca } }] }
      : undefined,
    include: { _count: { select: { ordens: true } } },
    orderBy: { nome: "asc" },
  });
  res.json(clientes);
});

router.get("/:id", async (req, res) => {
  const cliente = await prisma.cliente.findUnique({
    where: { id: Number(req.params.id) },
    include: { ordens: { orderBy: { dataEntrada: "desc" } } },
  });
  if (!cliente) return res.status(404).json({ erro: "Cliente não encontrado" });
  res.json(cliente);
});

router.post("/", async (req, res) => {
  const dados = clienteSchema.parse(req.body);
  const cliente = await prisma.cliente.create({ data: dados });
  res.status(201).json(cliente);
});

router.put("/:id", async (req, res) => {
  const dados = clienteSchema.parse(req.body);
  const cliente = await prisma.cliente.update({ where: { id: Number(req.params.id) }, data: dados });
  res.json(cliente);
});

router.delete("/:id", async (req, res) => {
  await prisma.cliente.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
