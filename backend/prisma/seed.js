import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

const url = new URL(process.env.DATABASE_URL);
const adapter = new PrismaMariaDb({ host: url.hostname, port: Number(url.port || 3306), user: decodeURIComponent(url.username), password: decodeURIComponent(url.password), database: url.pathname.slice(1) });
const prisma = new PrismaClient({ adapter });

const teams = [
  { name: "Alpine", country: "França", foundationYear: null },
  { name: "Aston Martin", country: "Reino Unido", foundationYear: null },
  { name: "Audi", country: "Alemanha", foundationYear: null },
  { name: "Cadillac", country: "Estados Unidos", foundationYear: null },
  { name: "Ferrari", country: "Itália", foundationYear: 1929 },
  { name: "Haas", country: "Estados Unidos", foundationYear: null },
  { name: "McLaren", country: "Reino Unido", foundationYear: 1963 },
  { name: "Mercedes", country: "Alemanha", foundationYear: 2010 },
  { name: "Racing Bulls", country: "Itália", foundationYear: null },
  { name: "Red Bull Racing", country: "Áustria", foundationYear: 2005 },
  { name: "Williams", country: "Reino Unido", foundationYear: null }
];

const drivers = [
  { name: "Pierre Gasly", number: 10, nationality: "Francesa", teamName: "Alpine" },
  { name: "Franco Colapinto", number: 43, nationality: "Argentina", teamName: "Alpine" },
  { name: "Fernando Alonso", number: 14, nationality: "Espanhola", teamName: "Aston Martin" },
  { name: "Lance Stroll", number: 18, nationality: "Canadense", teamName: "Aston Martin" },
  { name: "Nico Hülkenberg", number: 27, nationality: "Alemã", teamName: "Audi" },
  { name: "Gabriel Bortoleto", number: 5, nationality: "Brasileira", teamName: "Audi" },
  { name: "Sergio Pérez", number: 11, nationality: "Mexicana", teamName: "Cadillac" },
  { name: "Valtteri Bottas", number: 77, nationality: "Finlandesa", teamName: "Cadillac" },
  { name: "Charles Leclerc", number: 16, nationality: "Monegasca", teamName: "Ferrari" },
  { name: "Lewis Hamilton", number: 44, nationality: "Britânica", teamName: "Ferrari" },
  { name: "Esteban Ocon", number: 31, nationality: "Francesa", teamName: "Haas" },
  { name: "Oliver Bearman", number: 87, nationality: "Britânica", teamName: "Haas" },
  { name: "Lando Norris", number: 4, nationality: "Britânica", teamName: "McLaren" },
  { name: "Oscar Piastri", number: 81, nationality: "Australiana", teamName: "McLaren" },
  { name: "George Russell", number: 63, nationality: "Britânica", teamName: "Mercedes" },
  { name: "Andrea Kimi Antonelli", number: 12, nationality: "Italiana", teamName: "Mercedes" },
  { name: "Liam Lawson", number: 30, nationality: "Neozelandesa", teamName: "Racing Bulls" },
  { name: "Arvid Lindblad", number: 41, nationality: "Britânica", teamName: "Racing Bulls" },
  { name: "Max Verstappen", number: 3, nationality: "Neerlandesa", teamName: "Red Bull Racing" },
  { name: "Isack Hadjar", number: 6, nationality: "Francesa", teamName: "Red Bull Racing" },
  { name: "Carlos Sainz Jr.", number: 55, nationality: "Espanhola", teamName: "Williams" },
  { name: "Alexander Albon", number: 23, nationality: "Tailandesa", teamName: "Williams" }
];

const races2026 = [
  [1,"Australian Grand Prix","Albert Park Circuit","Austrália"],[2,"Chinese Grand Prix","Shanghai International Circuit","China"],
  [3,"Japanese Grand Prix","Suzuka Circuit","Japão"],[4,"Bahrain Grand Prix","Bahrain International Circuit","Bahrein"],
  [5,"Saudi Arabian Grand Prix","Jeddah Corniche Circuit","Arábia Saudita"],[6,"Miami Grand Prix","Miami International Autodrome","Estados Unidos"],
  [7,"Canadian Grand Prix","Circuit Gilles-Villeneuve","Canadá"],[8,"Monaco Grand Prix","Circuit de Monaco","Mônaco"],
  [9,"Spanish Grand Prix","Madrid Street Circuit","Espanha"],[10,"Austrian Grand Prix","Red Bull Ring","Áustria"],
  [11,"British Grand Prix","Silverstone","Reino Unido"],[12,"Belgian Grand Prix","Circuit de Spa-Francorchamps","Bélgica"],
  [13,"Hungarian Grand Prix","Hungaroring","Hungria"],[14,"Dutch Grand Prix","Circuit Zandvoort","Países Baixos"],
  [15,"Italian Grand Prix","Monza","Itália"],[16,"Singapore Grand Prix","Marina Bay Street Circuit","Singapura"],
  [17,"Azerbaijan Grand Prix","Baku City Circuit","Azerbaijão"],[18,"United States Grand Prix","Circuit of the Americas","Estados Unidos"],
  [19,"Mexican Grand Prix","Autódromo Hermanos Rodríguez","México"],[20,"São Paulo Grand Prix","Interlagos","Brasil"],
  [21,"Las Vegas Grand Prix","Las Vegas Strip Circuit","Estados Unidos"],[22,"Qatar Grand Prix","Losail International Circuit","Catar"],
  [23,"Abu Dhabi Grand Prix","Yas Marina Circuit","Emirados Árabes Unidos"]
];

async function main() {
  for (const team of teams) await prisma.team.upsert({ where: { name: team.name }, update: team, create: team });

  for (const driver of drivers) {
    const team = await prisma.team.findUnique({ where: { name: driver.teamName } });
    await prisma.driver.upsert({
      where: { number: driver.number },
      update: { name: driver.name, nationality: driver.nationality, birthDate: null, teamId: team.id },
      create: { name: driver.name, number: driver.number, nationality: driver.nationality, birthDate: null, teamId: team.id }
    });

    const duplicateRecords = await prisma.driver.findMany({ where: { name: driver.name } });
    for (const duplicate of duplicateRecords) {
      if (duplicate.number !== driver.number) {
        await prisma.driver.delete({ where: { id: duplicate.id } });
      }
    }
  }

  for (const oldName of ["Scuderia Ferrari", "Mercedes-AMG"]) {
    const oldTeam = await prisma.team.findUnique({ where: { name: oldName }, include: { drivers: true } });
    if (oldTeam && oldTeam.drivers.length === 0) await prisma.team.delete({ where: { id: oldTeam.id } });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@f1hub.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("Defina ADMIN_PASSWORD no arquivo backend/.env antes de executar o seed");
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: process.env.ADMIN_NAME || "F1 HUB Admin", role: "ADMIN" },
    create: { name: process.env.ADMIN_NAME || "F1 HUB Admin", email: adminEmail, password: await bcrypt.hash(adminPassword, 12), role: "ADMIN" }
  });
  console.log("Seed concluído: 11 equipes e 22 pilotos configurados.");

  for (const [round, name, circuit, country] of races2026) {
    await prisma.race.upsert({
      where: { year_round: { year: 2026, round } },
      update: { name, circuit, country },
      create: { year: 2026, round, name, circuit, country }
    });
  }
}
main().finally(() => prisma.$disconnect());
