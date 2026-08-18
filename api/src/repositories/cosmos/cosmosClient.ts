import { CosmosClient, Container } from '@azure/cosmos';
import { config } from '../../config/env.js';

let cosmosClientInstance: CosmosClient | null = null;

export function getCosmosClient(): CosmosClient {
  if (!cosmosClientInstance) {
    if (!config.cosmos.key) {
      throw new Error('COSMOS_KEY is not configured in environment variables.');
    }
    cosmosClientInstance = new CosmosClient({
      endpoint: config.cosmos.endpoint,
      key: config.cosmos.key,
    });
  }
  return cosmosClientInstance;
}

export function getCosmosContainer(containerName: string): Container {
  const client = getCosmosClient();
  return client.database(config.cosmos.database).container(containerName);
}
