// Impport dtos
import { CursorPagedReqQueryDto } from "../dtos/pagination.dto";

export type TServiceMethodOptions = {
  canExecuteOnDeleted: boolean;
  readerId?: string;
  executorId?: string;
};

export type TFindManyParams = {
  query: any;
  paged: CursorPagedReqQueryDto;
};

export type TFindOneParams = {
  query: any;
};

export interface IBaseService {
  findMany(params: TFindManyParams, options?: TServiceMethodOptions): Promise<any>;
  findOne(params: TFindOneParams, options?: TServiceMethodOptions): Promise<any>;
  create(params: any, options?: TServiceMethodOptions): Promise<any>;
  update(params: any, options?: TServiceMethodOptions): Promise<any>;
  remove(params: TFindOneParams, options?: TServiceMethodOptions): Promise<any>;
}
