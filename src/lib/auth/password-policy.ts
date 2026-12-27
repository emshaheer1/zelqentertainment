export const MIN_ADMIN_PASSWORD_LENGTH = 12;

export function adminPasswordProblems(password: string) {
  const problems: string[] = [];
  if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
    problems.push(`Use at least ${MIN_ADMIN_PASSWORD_LENGTH} characters`);
  }
  if (!/[a-z]/.test(password)) {
    problems.push("Add a lowercase letter");
  }
  if (!/[A-Z]/.test(password)) {
    problems.push("Add an uppercase letter");
  }
  if (!/[0-9]/.test(password)) {
    problems.push("Add a number");
  }
  return problems;
}

export function isStrongAdminPassword(password: string) {
  return adminPasswordProblems(password).length === 0;
}
