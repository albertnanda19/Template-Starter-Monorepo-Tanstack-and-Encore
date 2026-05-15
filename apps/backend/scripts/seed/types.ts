export type SeedEnvironment = "development" | "test";

export type SeederOptions = {
  environment: SeedEnvironment;
  truncate: boolean;
  verbose: boolean;
};

export type SeederResult = {
  seederName: string;
  inserted: number;
  skipped: number;
  duration: number;
  error?: string;
};

export interface Seeder {
  name: string;
  order: number;
  run(options: SeederOptions): Promise<SeederResult>;
}
