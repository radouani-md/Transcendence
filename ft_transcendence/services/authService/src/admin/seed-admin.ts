import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcryptjs'

export async function seedAdmin(prisma: PrismaService) {
    const email = process.env.ADMIN_EMAIL;
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    const fullName = process.env.ADMIN_fullName;


    if (!email || !username || !password || !fullName) {
        throw new Error('Admin credentials are missing');
    }

    const existingAdmin = await prisma.user.findUnique({
        where: { email },
    });

    if (existingAdmin) {
        if (existingAdmin.role !== 'ADMIN') {
            throw new Error('Admin email belongs to a non-admin account');
        }
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
        data: {
            email,
            username,
            fullName,
            password: hashedPassword,
            role: 'ADMIN',
        },
    });

    console.log('Initial admin account created');
}