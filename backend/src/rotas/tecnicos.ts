import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";

const router = Router();

const tecnicoSchema = z.object({
  nome: z.string().min(3).max(60),
  especialidade: z.string().min(3).max(60),
  ativo: z.boolean().optional(),
});

router.get("/", async (_req, res) => {
  const tecnicos = await prisma.tecnico.findMany({
    include: { _count: { select: { ordens: { where: { status: { notIn: ["ENTREGUE", "CANCELADA"] } } } } } },
    orderBy: { nome: "asc" },
  });
  res.json(tecnicos);
});

router.post("/", async (req, res) => {
  const dados = tecnicoSchema.parse(req.body);
  const tecnico = await prisma.tecnico.create({ data: dados });
  res.status(201).json(tecnico);
});

router.put("/:id", async (req, res) => {
  const dados = tecnicoSchema.partial().parse(req.body);
  const tecnico = await prisma.tecnico.update({ where: { id: Number(req.params.id) }, data: dados });
  res.json(tecnico);
});

router.delete("/:id", async (req, res) => {
  await prisma.tecnico.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
