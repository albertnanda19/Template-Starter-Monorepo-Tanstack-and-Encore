import type { NewUser } from "@repo/database-postgres/schema";
import type { SeedEnvironment } from "../types";

const DEVELOPMENT_USERS: NewUser[] = [
  { email: "admin@example.com", name: "Admin User" },
  { email: "john.doe@example.com", name: "John Doe" },
  { email: "jane.smith@example.com", name: "Jane Smith" },
  { email: "bob.johnson@example.com", name: "Bob Johnson" },
  { email: "alice.williams@example.com", name: "Alice Williams" },
  { email: "charlie.brown@example.com", name: "Charlie Brown" },
  { email: "diana.ross@example.com", name: "Diana Ross" },
  { email: "eddie.murphy@example.com", name: "Eddie Murphy" },
  { email: "fiona.apple@example.com", name: "Fiona Apple" },
  { email: "george.lucas@example.com", name: "George Lucas" },
  { email: "helen.mirren@example.com", name: "Helen Mirren" },
  { email: "ian.mckellen@example.com", name: "Ian McKellen" },
  { email: "julia.roberts@example.com", name: "Julia Roberts" },
  { email: "kevin.bacon@example.com", name: "Kevin Bacon" },
  { email: "laura.dern@example.com", name: "Laura Dern" },
  { email: "michael.jordan@example.com", name: "Michael Jordan" },
  { email: "natalie.portman@example.com", name: "Natalie Portman" },
  { email: "oscar.isaac@example.com", name: "Oscar Isaac" },
  { email: "pamela.anderson@example.com", name: "Pamela Anderson" },
  { email: "quentin.tarantino@example.com", name: "Quentin Tarantino" },
];

const TEST_USERS: NewUser[] = [
  { email: "test.user1@test.com", name: "Test User 1" },
  { email: "test.user2@test.com", name: "Test User 2" },
  { email: "test.user3@test.com", name: "Test User 3" },
];

export function generateUserData(count: number, environment: SeedEnvironment): NewUser[] {
  switch (environment) {
    case "test":
      return TEST_USERS.slice(0, Math.min(count, TEST_USERS.length));
    default:
      return DEVELOPMENT_USERS.slice(0, Math.min(count, DEVELOPMENT_USERS.length));
  }
}
