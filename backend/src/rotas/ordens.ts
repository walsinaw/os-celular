import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { StatusOS } from "../generated/prisma/enums.js";

const router = Router();

const ordemSchema = z.object({
  clienteId: z.coerce.number().int().positive("Selecione um cliente"),
  tecnicoId: z.coerce.number().int().positive().nullable().optional(),
  marca: z.string().min(2, "Informe a marca").max(30),
  modelo: z.string().min(1, "Informe o modelo").max(50),
  imei: z.string().max(20).optional().or(z.literal("")).transform((v) => v || null),
  defeito: z.string().min(5, "Descreva o defeito (mín. 5 caracteres)").max(300),
  diagnostico: z.string().max(300).optional().or(z.literal("")).transform((v) => v || null),
  valorOrcamento: z.coerce.number().nonnegative().nullable().optional(),
  previsaoEntrega: z.coerce.date().nullable().optional(),
});

const statusSchema = z.object({
  status: z.enum(StatusOS),
  observacao: z.string().max(200).optional(),
});

// fluxo permitido entre os status (evita pular etapas ou voltar de ENTREGUE)
const transicoes: Record<StatusOS, StatusOS[]> = {
  ABERTA: ["EM_ANALISE", "CANCELADA"],
  EM_ANALISE: ["AGUARDANDO_APROVACAO", "CANCELADA"],
  AGUARDANDO_APROVACAO: ["EM_CONSERTO", "CANCELADA"],
  EM_CONSERTO: ["PRONTA", "CANCELADA"],
  PRONTA: ["ENTREGUE"],
  ENTREGUE: [],
  CANCELADA: [],
};

const incluirRelacoes = {
  cliente: { select: { id: true, nome: true, telefone: true } },
  tecnico: { select: { id: true, nome: true } },
} as const;

// listagem com filtro por status e busca por cliente, modelo ou nº da OS
router.get("/", async (req, res) => {
  const status = req.query.status ? z.enum(StatusOS).parse(req.query.status) : undefined;
  const busca = String(req.query.busca ?? "").trim();
  const numero = Number(busca);

  const ordens = await prisma.ordemServico.findMany({
    where: {
      status,
      ...(busca && {
        OR: [
          ...(Number.isInteger(numero) && numero > 0 ? [{ id: numero }] : []),
          { modelo: { contains: busca, mode: "insensitive" as const } },
          { marca: { contains: busca, mode: "insensitive" as const } },
          { cliente: { nome: { contains: busca, mode: "insensitive" as const } } },
        ],
      }),
    },
    include: incluirRelacoes,
    orderBy: { dataEntrada: "desc" },
  });
  res.json(ordens);
});

router.get("/:id", async (req, res) => {
  const ordem = await prisma.ordemServico.findUnique({
    where: { id: Number(req.params.id) },
    include: { ...incluirRelacoes, historico: { orderBy: { criadoEm: "asc" } } },
  });
  if (!ordem) return res.status(404).json({ erro: "OS não encontrada" });
  res.json({ ...ordem, proximosStatus: transicoes[ordem.status] });
});

router.post("/", async (req, res) => {
  const dados = ordemSchema.parse(req.body);
  const ordem = await prisma.ordemServico.create({
    data: { ...dados, historico: { create: { status: "ABERTA", observacao: "OS aberta" } } },
    include: incluirRelacoes,
  });
  res.status(201).json(ordem);
});

router.put("/:id", async (req, res) => {
  const dados = ordemSchema.parse(req.body);
  const ordem = await prisma.ordemServico.update({
    where: { id: Number(req.params.id) },
    data: dados,
    include: incluirRelacoes,
  });
  res.json(ordem);
});

// troca de status: valida a transição e grava no histórico na mesma transação
router.patch("/:id/status", async (req, res) => {
  const id = Number(req.params.id);
  const { status, observacao } = statusSchema.parse(req.body);

  const atual = await prisma.ordemServico.findUnique({ where: { id } });
  if (!atual) return res.status(404).json({ erro: "OS não encontrada" });

  if (!transicoes[atual.status].includes(status)) {
    return res.status(422).json({ erro: `Não é possível mudar de ${atual.status} para ${status}` });
  }
  if (status === "AGUARDANDO_APROVACAO" && atual.valorOrcamento == null) {
    return res.status(422).json({ erro: "Informe o valor do orçamento antes de enviar para aprovação" });
  }

  const [ordem] = await prisma.$transaction([
    prisma.ordemServico.update({
      where: { id },
      data: { status, dataEntrega: status === "ENTREGUE" ? new Date() : undefined },
      include: incluirRelacoes,
    }),
    prisma.historicoStatus.create({ data: { ordemId: id, status, observacao } }),
  ]);
  res.json(ordem);
});

router.delete("/:id", async (req, res) => {
  await prisma.ordemServico.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
