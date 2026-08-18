export const config = {
  env: process.env.NODE_ENV || 'development',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true' || !process.env.COSMOS_KEY,
  
  cors: {
    allowedOrigins: (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173').split(','),
  },

  cosmos: {
    endpoint: process.env.COSMOS_ENDPOINT || 'https://agodes-cosmos.documents.azure.com:443/',
    key: process.env.COSMOS_KEY || '',
    database: process.env.COSMOS_DATABASE || 'AgodesDB',
    containers: {
      videos: process.env.COSMOS_VIDEOS_CONTAINER || 'Videos',
      users: process.env.COSMOS_USERS_CONTAINER || 'Users',
      comments: process.env.COSMOS_COMMENTS_CONTAINER || 'Comments',
      ratings: process.env.COSMOS_RATINGS_CONTAINER || 'Ratings',
    },
  },

  storage: {
    accountName: process.env.AZURE_STORAGE_ACCOUNT_NAME || 'agodesstorage',
    accountKey: process.env.AZURE_STORAGE_ACCOUNT_KEY || '',
    containerName: process.env.AZURE_STORAGE_CONTAINER_NAME || 'videos',
  },
};
