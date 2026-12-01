export function resolveApiBase(configuredBase: string | undefined): string {
  const apiBase = configuredBase?.trim();

  if (!apiBase) {
    throw new Error("VITE_API_BASE is required");
  }

  return apiBase.replace(/\/+$/, "");
}
