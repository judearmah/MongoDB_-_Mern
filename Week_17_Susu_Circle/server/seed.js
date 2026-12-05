import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import { Contribution } from './models/Contribution.js'
import { Group } from './models/Group.js'
import { Member } from './models/Member.js'
import { User } from './models/User.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '.env') })

async function seed() {
  await connectDB()

  const demoEmail = 'ama@susu.test'
  const secondEmail = 'kwesi@susu.test'

  let ama = await User.findOne({ email: demoEmail })
  if (!ama) {
    const passwordHash = await bcrypt.hash('password123', 10)
    ama = await User.create({
      name: 'Ama Mensah',
      email: demoEmail,
      passwordHash,
    })
  }

  let kwesi = await User.findOne({ email: secondEmail })
  if (!kwesi) {
    const passwordHash = await bcrypt.hash('password123', 10)
    kwesi = await User.create({
      name: 'Kwesi Boateng',
      email: secondEmail,
      passwordHash,
    })
  }

  const existingGroup = await Group.findOne({ ownerId: ama._id, name: 'Market Women Susu' })
  if (!existingGroup) {
    const group1 = await Group.create({
      ownerId: ama._id,
      name: 'Market Women Susu',
      amount: 100,
      frequency: 'weekly',
      startDate: '2026-11-01',
    })

    const m1 = await Member.create({ groupId: group1._id, name: 'Ama Mensah', paid: true })
    const m2 = await Member.create({ groupId: group1._id, name: 'Abena Osei', paid: true })
    await Member.create({ groupId: group1._id, name: 'Efua Darko', paid: false })

    await Contribution.create([
      { groupId: group1._id, memberId: m1._id, memberName: m1.name, amount: 100, date: '2026-11-01' },
      { groupId: group1._id, memberId: m2._id, memberName: m2.name, amount: 100, date: '2026-11-02' },
    ])
  }

  const existingSecondGroup = await Group.findOne({ ownerId: kwesi._id, name: 'Tech Circle Monthly' })
  if (!existingSecondGroup) {
    const group2 = await Group.create({
      ownerId: kwesi._id,
      name: 'Tech Circle Monthly',
      amount: 500,
      frequency: 'monthly',
      startDate: '2026-11-15',
    })

    const k1 = await Member.create({ groupId: group2._id, name: 'Kwesi Boateng', paid: true })
    await Member.create({ groupId: group2._id, name: 'Kofi Asante', paid: false })

    await Contribution.create({
      groupId: group2._id,
      memberId: k1._id,
      memberName: k1.name,
      amount: 500,
      date: '2026-11-15',
    })
  }

  console.log('Seed complete. Demo login: ama@susu.test / password123')
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
