/**
 * Demo seeding creates accounts (including an admin) with passwords that are
 * known to anyone who can read this source tree, and the seed scripts wipe
 * the user/lead collections first. It is therefore opt-in only:
 *
 *   SEED_DEMO_ACCOUNTS=true            required in every environment
 *   SEED_DEMO_IN_PRODUCTION=true       additionally required when
 *                                      NODE_ENV=production
 *
 * Anything else (unset, "false", "1", ...) skips seeding entirely, before
 * any database connection or wipe. Only ever enable this against a
 * throwaway/demo database.
 */
export const demoSeedingAllowed = (): boolean => {
  if (process.env.SEED_DEMO_ACCOUNTS !== 'true') {
    console.warn(
      'Skipping demo seed: set SEED_DEMO_ACCOUNTS=true to create demo accounts (throwaway databases only).'
    );
    return false;
  }
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.SEED_DEMO_IN_PRODUCTION !== 'true'
  ) {
    console.warn(
      'Skipping demo seed: NODE_ENV=production also requires SEED_DEMO_IN_PRODUCTION=true. ' +
        'Demo accounts have publicly known passwords; never seed them into a database with real data.'
    );
    return false;
  }
  return true;
};
