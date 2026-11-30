import dotenv from 'dotenv';
dotenv.config();

export const config = {
  appName: 'Serene',
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri: process.env.MONGODB_URI || 'mongodb+srv://ssrathee30_db_user:WIHnJzkB9zqT4Ih9@cluster0.g7gxzqw.mongodb.net/serene?retryWrites=true&w=majority&appName=Cluster0',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_min_32_characters_serene_wellness_123',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_jwt_refresh_secret_min_32_characters_serene_456',
  encryptionKey: process.env.ENCRYPTION_KEY || 'sX19P/zHlMvP7K8U9rY2X+qT4W8vN1yL5eA7bC3dE9g=',
  clientOrigin: process.env.CLIENT_ORIGIN || 'https://serene.satvikrathee.workers.dev',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: (process.env.NODE_ENV === 'production' ? 'strict' : 'lax') as 'strict' | 'lax',
    path: '/'
  }
};
