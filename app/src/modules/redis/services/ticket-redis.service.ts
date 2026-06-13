import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class TicketRedisService implements OnModuleInit, OnModuleDestroy {
  private redisClient: Redis;

  onModuleInit() {
    // Kết nối tới Container Redis siêu nhẹ bạn vừa tạo ở Docker
    this.redisClient = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: Number(process.env.REDIS_PORT) || 6379,
    });
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
  }

  /**
   * Initiate ticket count when admin open program for sale.
   * @param programId 
   * @param count 
   */
  async initTicketCount(programId: string, count: number): Promise<void> {
    const key = `program:${programId}:slots`;
    await this.redisClient.set(key, count);
  }

  /**
   * Get current ticket count.
   * @param programId 
   * @returns 
   */
  async getTicketCount(programId: string): Promise<number> {
    const key = `program:${programId}:slots`;
    const count = await this.redisClient.get(key);
    return count ? parseInt(count, 10) : 0;
  }

  /**
   * Decrease ticket count by `quantity` and return new result.
   * @param programId 
   * @param quantity 
   * @returns 
   */
  async decrementTicketCount(
    programId: string,
    quantity: number,
  ): Promise<number> {
    const key = `program:${programId}:slots`;
    return await this.redisClient.decrby(key, quantity);
  }

  /**
   * Increase ticket count by `quantity` and return new result.
   * @param programId 
   * @param quantity 
   * @returns 
   */
  async incrementTicketCount(
    programId: string,
    quantity: number,
  ): Promise<number> {
    const key = `program:${programId}:slots`;
    return await this.redisClient.incrby(key, quantity);
  }

  /**
   * Block user from multiple booking.
   * @param userId 
   * @param programId 
   * @param ttlSeconds 
   * @returns 
   */
  async tryLockBooking(
    userId: string,
    programId: string,
    ttlSeconds = 600,
  ): Promise<boolean> {
    const key = `booking:user:${userId}:program:${programId}`;
    const result = await this.redisClient.set(
      key,
      'PENDING',
      'EX',
      ttlSeconds,
      'NX',
    );
    return result === 'OK';
  }

  /**
   * Update booking status.
   * @param userId 
   * @param programId 
   * @param status 
   * @param ttlSeconds 
   */
  async updateBookingStatus(
    userId: string,
    programId: string,
    status: string,
    ttlSeconds = 300,
  ): Promise<void> {
    const key = `booking:user:${userId}:program:${programId}`;
    await this.redisClient.set(key, status, 'EX', ttlSeconds);
  }

  /**
   * Get current booking status.
   * @param userId 
   * @param programId 
   * @returns 
   */
  async getBookingStatus(
    userId: string,
    programId: string,
  ): Promise<string | null> {
    const key = `booking:user:${userId}:program:${programId}`;
    return await this.redisClient.get(key);
  }
}
