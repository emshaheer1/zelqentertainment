export const MIN_SESSION_SECRET_LENGTH = 32;

const REQUIRED_SERVER_VARS = ["DATABASE_URL", "SESSION_SECRET"] as const;

const PUBLIC_SECRET_PATTERN =
  /(SECRET|PASSWORD|SERVICE_ROLE|DATABASE_URL|PRIVATE_KEY|ACCESS_TOKEN)/i;

export function collectServerEnvProblems(
  env: Record<string, string | undefined>,
) {
  const problems: string[] = [];

  for (const name of REQUIRED_SERVER_VARS) {
    if (!env[name]?.trim()) {
      problems.push(`${name} is not configured`);
    }
  }

  const databaseUrl = env.DATABASE_URL?.trim() ?? "";
  if (
    databaseUrl &&
    !databaseUrl.startsWith("postgres://") &&
    !databaseUrl.startsWith("postgresql://")
  ) {
    problems.push("DATABASE_URL must be a PostgreSQL connection string");
  }

  const sessionSecret = env.SESSION_SECRET ?? "";
  if (sessionSecret && sessionSecret.length < MIN_SESSION_SECRET_LENGTH) {
    problems.push(
      `SESSION_SECRET must be at least ${MIN_SESSION_SECRET_LENGTH} characters`,
    );
  }

  for (const name of Object.keys(env)) {
    if (name.startsWith("NEXT_PUBLIC_") && PUBLIC_SECRET_PATTERN.test(name)) {
      problems.push(`${name} must not be exposed as a public environment variable`);
    }
  }

  if (env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    problems.push(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY must not be exposed as a public environment variable",
    );
  }

  return problems;
}

export function assertValidServerEnv(
  env: Record<string, string | undefined> = process.env,
) {
  const problems = collectServerEnvProblems(env);
  if (problems.length > 0) {
    throw new Error(`Invalid server environment: ${problems.join("; ")}`);
  }
}
