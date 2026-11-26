import { prisma } from "../src/prisma.js";

async function main() {
  await prisma.historicoStatus.deleteMany();
  await prisma.ordemServico.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.tecnico.deleteMany();

  const [ana, bruno, carla] = await Promise.all([
    prisma.cliente.create({ data: { nome: "Ana Souza", telefone: "(53) 99111-2233", email: "ana@email.com" } }),
    prisma.cliente.create({ data: { nome: "Bruno Lima", telefone: "(53) 98444-5566" } }),
    prisma.cliente.create({ data: { nome: "Carla Mendes", telefone: "(53) 99777-8899", email: "carla@email.com" } }),
  ]);
  const [joao, marta] = await Promise.all([
    prisma.tecnico.create({ data: { nome: "João Pereira", especialidade: "Troca de tela e bateria" } }),
    prisma.tecnico.create({ data: { nome: "Marta Ribeiro", especialidade: "Placa e microsoldagem" } }),
  ]);

  const dia = 24 * 60 * 60 * 1000;
  const ordens = [
    { clienteId: ana.id, tecnicoId: joao.id, marca: "Samsung", modelo: "Galaxy A54", defeito: "Tela trincada após queda", valorOrcamento: 650, status: "EM_CONSERTO" as const, previsaoEntrega: new Date(Date.now() + 2 * dia) },
    { clienteId: bruno.id, tecnicoId: marta.id, marca: "Apple", modelo: "iPhone 13", defeito: "Não liga, caiu na água", diagnostico: "Oxidação na placa", valorOrcamento: 900, status: "AGUARDANDO_APROVACAO" as const, previsaoEntrega: new Date(Date.now() - 1 * dia) },
    { clienteId: carla.id, tecnicoId: joao.id, marca: "Motorola", modelo: "Moto G84", defeito: "Bateria descarregando rápido", valorOrcamento: 220, status: "ENTREGUE" as const, dataEntrega: new Date() },
    { clienteId: ana.id, marca: "Xiaomi", modelo: "Redmi Note 13", defeito: "Conector de carga com mau contato", status: "ABERTA" as const },
  ];

  for (const o of ordens) {
    await prisma.ordemServico.create({
      data: { ...o, historico: { create: { status: o.status, observacao: "Cadastrado pelo seed" } } },
    });
  }
  console.log("Seed concluído");
}

main().finally(() => prisma.$disconnect());
