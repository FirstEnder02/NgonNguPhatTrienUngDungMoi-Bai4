import { type Product } from "@shared/schema";

export interface IStorage {
  // We don't strictly need storage for this app since it proxies an external API,
  // but keeping the pattern is good practice.
  // We can add caching here later if needed.
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
