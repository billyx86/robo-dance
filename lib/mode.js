// Token guard for temporary robot-mode overrides (#10). Any user-initiated
// mode change bumps the token, invalidating a pending revert.
export function createTokenGuard() {
  let token = 0;
  return {
    bump() {
      token += 1;
      return token;
    },
    isValid(t) {
      return t === token;
    },
  };
}
