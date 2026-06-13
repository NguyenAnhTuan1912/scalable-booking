import { BuiltTime_NotImplementedError } from '../errors/build-time.error';
import type { TServiceMethodOptions } from 'src/common/interfaces/base-service.interface';

// Giữ nguyên interface bọc Prisma Delegate
type TGenericPrismaDelegate = {
  findMany: (args?: any) => Promise<any[]>;
  findUnique: (args: any) => Promise<any | null>;
  findFirst: (args?: any) => Promise<any | null>;
  create: (args: any) => Promise<any>;
  update: (args: any) => Promise<any>;
  delete: (args: any) => Promise<any>;
};

export abstract class Prisma_BaseService<
  T, // Kiểu dữ liệu Entity trả về (ví dụ: Program)
  Delegate extends TGenericPrismaDelegate, // Prisma Delegate
  FindManyDto, // 🌟 Nhận DTO filter từ Controller
  FindOneDto, // 🌟 Nhận DTO/Object findOne (ví dụ: { id: string })
  CreateDto, // 🌟 Nhận CreateDto
  UpdateDto, // 🌟 Nhận UpdateDto
> {
  constructor(protected readonly modelDelegate: Delegate) {}

  /**
   * Chuyển đổi từ CreateDto sang cấu trúc `{ data: ... }` của Prisma
   */
  buildInsertData(dto: CreateDto): any {
    return { data: dto };
  }

  /**
   * Chuyển đổi từ UpdateDto sang cấu trúc `{ data: ... }` của Prisma
   */
  buildUpdateData(dto: UpdateDto): any {
    return { data: dto };
  }

  /**
   * Chuyển đổi từ FindOneDto sang cấu trúc `{ where: ... }` của Prisma
   */
  buildFindOneQuery(dto: FindOneDto, options?: TServiceMethodOptions): any {
    throw new BuiltTime_NotImplementedError(
      'Implement method `buildFindOneQuery` before using it',
    );
  }

  /**
   * Chuyển đổi từ FindManyDto sang cấu trúc `{ where, orderBy, take, skip }` của Prisma
   */
  buildFindManyQuery(dto: FindManyDto, options?: TServiceMethodOptions): any {
    throw new BuiltTime_NotImplementedError(
      'Implement method `buildFindManyQuery` before using it',
    );
  }

  async findMany(
    params: FindManyDto,
    options?: TServiceMethodOptions,
  ): Promise<T[]> {
    const queryInput = this.buildFindManyQuery(params, options);
    return await this.modelDelegate.findMany(queryInput);
  }

  async findOne(
    params: FindOneDto,
    options?: TServiceMethodOptions,
  ): Promise<T | null> {
    const queryInput = this.buildFindOneQuery(params, options);
    return await this.modelDelegate.findFirst(queryInput);
  }

  async create(params: CreateDto, options?: TServiceMethodOptions): Promise<T> {
    const insertPayload = this.buildInsertData(params);
    return await this.modelDelegate.create(insertPayload);
  }

  async update(
    params: { where: FindOneDto; data: UpdateDto },
    options?: TServiceMethodOptions,
  ): Promise<T> {
    const queryInput = this.buildFindOneQuery(params.where, options);
    const updatePayload = this.buildUpdateData(params.data);

    return await this.modelDelegate.update({
      where: queryInput.where || queryInput,
      data: updatePayload.data || updatePayload,
    });
  }

  async remove(
    params: FindOneDto,
    options?: TServiceMethodOptions,
  ): Promise<T> {
    const queryInput = this.buildFindOneQuery(params, options);
    return await this.modelDelegate.delete({
      where: queryInput.where || queryInput,
    });
  }
}
