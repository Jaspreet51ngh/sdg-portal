import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const users = [
  { username: "krishnappa", name: "Dr. M.RM. Krishnappa", role: "faculty", password: "sdg2025" },
  { username: "nithyanandan", name: "Dr. S. Nithyanandan", role: "faculty", password: "sdg2025" },
  { username: "nataraj", name: "Dr. B. Nataraj", role: "faculty", password: "sdg2025" },
  { username: "mathiyalagan", name: "Dr. P. Mathiyalagan", role: "faculty", password: "sdg2025" },
  { username: "jansirani", name: "Mrs.S.Jansi Rani", role: "faculty", password: "sdg2025" },
  { username: "krishnaprabha", name: "Dr. S. Krishnaprabha", role: "faculty", password: "sdg2025" },
  { username: "hema", name: "Dr. S. Hema", role: "faculty", password: "sdg2025" },
  { username: "kishorekumar", name: "Dr. A. Kishore Kumar", role: "faculty", password: "sdg2025" },
  { username: "sebastianvindrojude", name: "Dr. P. Sebastian Vindro Jude", role: "faculty", password: "sdg2025" },
  { username: "mohankumar", name: "Mr. R. Mohankumar", role: "faculty", password: "sdg2025" },
  { username: "gunasekar", name: "Dr. N. Gunasekar", role: "faculty", password: "sdg2025" },
  { username: "raveen", name: "Dr. R. Raveen", role: "faculty", password: "sdg2025" },
  { username: "radhika", name: "Dr. V. Radhika", role: "faculty", password: "sdg2025" },
  { username: "sreeja", name: "Dr. J. Sreeja", role: "faculty", password: "sdg2025" },
  { username: "admin", name: "Administrator", role: "admin", password: "admin2025" },
]

async function main() {
  console.log('Start seeding ...')
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { username: u.username },
      update: {},
      create: u,
    })
    console.log(`Created user with id: ${user.id}`)
  }
  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })