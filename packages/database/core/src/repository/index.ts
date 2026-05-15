import type { DatabaseAdapter, QueryFilter, PaginatedResult, RepositoryResult } from "../types/index";
import { DatabaseError, QueryError, type RepositoryError } from "../errors/index";

export abstract class BaseRepository<TEntity, TCreateInput, TUpdateInput> {
  constructor(protected readonly adapter: DatabaseAdapter) {}

  // ── Abstract Methods ────────────────────────────

  abstract findById(id: string | number): Promise<RepositoryResult<TEntity>>;
  abstract findMany(
    filter?: QueryFilter<TEntity>,
  ): Promise<RepositoryResult<PaginatedResult<TEntity>>>;
  abstract findOne(
    filter: Partial<TEntity>,
  ): Promise<RepositoryResult<TEntity | null>>;
  abstract create(data: TCreateInput): Promise<RepositoryResult<TEntity>>;
  abstract createMany(
    data: TCreateInput[],
  ): Promise<RepositoryResult<TEntity[]>>;
  abstract update(
    id: string | number,
    data: TUpdateInput,
  ): Promise<RepositoryResult<TEntity>>;
  abstract delete(id: string | number): Promise<RepositoryResult<boolean>>;
  abstract count(
    filter?: Partial<TEntity>,
  ): Promise<RepositoryResult<number>>;

  // ── Concrete Helpers ────────────────────────────

  protected ok<T>(data: T): RepositoryResult<T> {
    return { success: true, data };
  }

  protected fail(error: RepositoryError): RepositoryResult<never> {
    return { success: false, error };
  }

  protected handleError(
    error: unknown,
    context: string,
  ): RepositoryResult<never> {
    if (error instanceof DatabaseError) {
      return this.fail(error);
    }
    if (error instanceof Error) {
      return this.fail(new QueryError(context, error));
    }
    return this.fail(
      new DatabaseError(`Unknown error in ${context}`, error),
    );
  }
}
