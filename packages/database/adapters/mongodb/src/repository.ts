import type { DatabaseAdapter, QueryFilter, RepositoryResult, PaginatedResult } from "@repo/database";
import { BaseRepository, NotFoundError } from "@repo/database";
import { ObjectId, type Document } from "mongodb";
import type { MongoAdapter } from "./adapter";

export abstract class MongoRepository<
  TEntity extends Document,
> extends BaseRepository<
  TEntity,
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  Omit<TEntity, "_id">,
  Partial<Omit<TEntity, "_id">>
> {
  constructor(
    adapter: MongoAdapter,
    private readonly collectionName: string,
  ) {
    super(adapter as unknown as DatabaseAdapter);
  }

  private getCollection() {
    return (this.adapter as unknown as MongoAdapter).collection<TEntity>(
      this.collectionName,
    );
  }

  async findById(id: string | number): Promise<RepositoryResult<TEntity>> {
    try {
      const collection = this.getCollection();
      const doc = await collection.findOne({
        _id: new ObjectId(String(id)),
      } as any);
      if (!doc) {
        return this.fail(
          new NotFoundError(this.collectionName, id),
        );
      }
      return this.ok(doc as any);
    } catch (err) {
      return this.handleError(err, `findById(${id})`);
    }
  }

  async findMany(
    filter?: QueryFilter<TEntity>,
  ): Promise<RepositoryResult<PaginatedResult<TEntity>>> {
    try {
      const collection = this.getCollection();
      const { _limit, _offset, _orderBy, _orderDir, ...where } =
        filter ?? ({} as QueryFilter<TEntity>);
      const limit = _limit ?? 20;
      const offset = _offset ?? 0;

      const sort =
        _orderBy && _orderDir
          ? ({ [_orderBy as string]: _orderDir === "asc" ? 1 : -1 } as Record<
              string,
              1 | -1
            >)
          : undefined;

      const [data, total] = await Promise.all([
        collection
          .find(where as any)
          .sort(sort as any)
          .skip(offset)
          .limit(limit)
          .toArray(),
        collection.countDocuments(where as any),
      ]);

      return this.ok({
        data: data as TEntity[],
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      });
    } catch (err) {
      return this.handleError(err, "findMany");
    }
  }

  async findOne(
    filter: Partial<TEntity>,
  ): Promise<RepositoryResult<TEntity | null>> {
    try {
      const collection = this.getCollection();
      const doc = await collection.findOne(filter as any);
      return this.ok(doc as TEntity | null);
    } catch (err) {
      return this.handleError(err, "findOne");
    }
  }

  async create(
    data: Omit<TEntity, "_id">,
  ): Promise<RepositoryResult<TEntity>> {
    try {
      const collection = this.getCollection();
      const result = await collection.insertOne(data as any);
      const doc = await collection.findOne({ _id: result.insertedId } as any);
      return this.ok(doc as TEntity);
    } catch (err) {
      return this.handleError(err, "create");
    }
  }

  async createMany(
    data: Omit<TEntity, "_id">[],
  ): Promise<RepositoryResult<TEntity[]>> {
    try {
      const collection = this.getCollection();
      await collection.insertMany(data as any);
      return this.ok(data as TEntity[]);
    } catch (err) {
      return this.handleError(err, "createMany");
    }
  }

  async update(
    id: string | number,
    data: Partial<Omit<TEntity, "_id">>,
  ): Promise<RepositoryResult<TEntity>> {
    try {
      const collection = this.getCollection();
      const doc = await collection.findOneAndUpdate(
        { _id: new ObjectId(String(id)) } as any,
        { $set: data } as any,
        { returnDocument: "after" },
      );
      if (!doc) {
        return this.fail(
          new NotFoundError(this.collectionName, id),
        );
      }
      return this.ok(doc as TEntity);
    } catch (err) {
      return this.handleError(err, `update(${id})`);
    }
  }

  async delete(id: string | number): Promise<RepositoryResult<boolean>> {
    try {
      const collection = this.getCollection();
      const result = await collection.deleteOne({
        _id: new ObjectId(String(id)),
      } as any);
      return this.ok(result.deletedCount > 0);
    } catch (err) {
      return this.handleError(err, `delete(${id})`);
    }
  }

  async count(
    filter?: Partial<TEntity>,
  ): Promise<RepositoryResult<number>> {
    try {
      const collection = this.getCollection();
      const count = await collection.countDocuments(filter ?? {} as any);
      return this.ok(count);
    } catch (err) {
      return this.handleError(err, "count");
    }
  }
}
