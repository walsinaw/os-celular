import { Router } from "express";
import { prisma } from "../prisma.js";

const router = Router();

router.get("/", async (_req, res) => {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const [porStatus, faturamentoMes, atrasadas, totalClientes, recentes] = await Promise.all([
    prisma.ordemServico.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.ordemServico.aggregate({
      where: { status: "ENTREGUE", dataEntrega: { gte: inicioMes } },
      _sum: { valorOrcamento: true },
      _count: { _all: true },
    }),
    prisma.ordemServico.count({
      where: { previsaoEntrega: { lt: new Date() }, status: { notIn: ["PRONTA", "ENTREGUE", "CANCELADA"] } },
    }),
    prisma.cliente.count(),
    prisma.ordemServico.findMany({
      take: 5,
      orderBy: { dataEntrada: "desc" },
      include: { cliente: { select: { nome: true } } },
    }),
  ]);

  res.json({
    porStatus: Object.fromEntries(porStatus.map((s) => [s.status, s._count._all])),
    faturamentoMes: Number(faturamentoMes._sum.valorOrcamento ?? 0),
    entreguesMes: faturamentoMes._count._all,
    atrasadas,
    totalClientes,
    recentes,
  });
});

export default router;
