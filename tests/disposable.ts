// Only an explicitly confirmed, administrator-selected deployment may be used.
// Construct the origin here so input cannot supply a URL, credentials or path.
export function disposableOrigin(env: NodeJS.ProcessEnv) {
  const name = env.DISPOSABLE_CONVEX_NAME;
  if (
    env.GITHUB_EVENT_NAME !== "workflow_dispatch" ||
    env.GITHUB_REPOSITORY !== "joshuasknott/BetWFriends" ||
    env.GITHUB_REF !== "refs/heads/main" ||
    !name ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(name) ||
    name !== env.CONFIRMED_DISPOSABLE_NAME
  ) {
    throw new Error("Expected a main-branch dispatch with a matching disposable Convex name");
  }
  return `https://${name}.convex.cloud`;
}
