import 'dotenv/config';

const env = process.env;

export const config = {
  port: Number(env.PORT || 3000),
  publicUrl: (env.PUBLIC_URL || 'http://localhost:3000').replace(/\/$/, ''),
  dbPath: env.DB_PATH || './data/sdb.sqlite',
  production: env.NODE_ENV === 'production',
  devLogin: env.DEV_LOGIN === '1' && env.NODE_ENV !== 'production',
  // Código de convite: enquanto o login do Discord não fica pronto, quem tem o código entra.
  accessCode: env.ACCESS_CODE || '',
  discord: {
    clientId: env.DISCORD_CLIENT_ID || '',
    clientSecret: env.DISCORD_CLIENT_SECRET || '',
    guildId: env.DISCORD_GUILD_ID || '',
  },
  // Limites do terreno (metros). A casa ocupa x -14..14 e z -6,25..6,25, com 2 andares.
  world: { minX: -40, maxX: 40, minZ: -40, maxZ: 40, maxY: 7 },
  tickHz: 10,
  maxMovesPerSecond: 20,
};
