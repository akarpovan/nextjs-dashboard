import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import { z } from 'zod';
import type { User } from '@/app/lib/definitions';
import bcrypt from 'bcrypt';
import postgres from 'postgres';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

async function getUser(email: string): Promise<User | undefined> {
    try {
        const user = await sql<User[]>`SELECT * FROM users WHERE email=${email}`;
        return user[0];
    } catch (error) {
        console.error('Failed to fetch user:', error);
        throw new Error('Failed to fetch user.');
    }
}

export const { auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            async authorize(credentials) {
                console.log('1. authorize iniciado');

                const parsedCredentials = z
                    .object({ email: z.string().email(), password: z.string().min(6) })
                    .safeParse(credentials);

                if (!parsedCredentials.success) {
                    console.log('2. Invalid credentials (formato)');
                    return null;
                }

                const { email, password } = parsedCredentials.data;
                console.log('3. Email:', email);

                // First: obtain user
                const user = await getUser(email);
                console.log('4. User found:', user ? 'Sí' : 'No');

                // Second: verify if the user exists
                if (!user) {
                    console.log('5. User does not exist');
                    return null;
                }

                console.log('6. Hash in the database:', user.password);

                // Third: Compare passwords if the user exists
                const passwordsMatch = await bcrypt.compare(password, user.password);
                console.log('7. ¿Password matches?', passwordsMatch);

                if (!passwordsMatch) {
                    console.log('8. Incorrect password');
                    return null;
                }

                // Four: : Return user
                console.log('9. Authentication successful');
                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                };
            },
        }),
    ],
});