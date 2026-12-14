/**
 * The demo site's accounts. They are printed on its login page for anyone to use, so they are
 * not secrets. In a real project these come from the environment (a .env file locally, the
 * pipeline's secret store in CI) and never from the repository.
 */
export const PASSWORD = process.env.DEMO_PASSWORD ?? 'secret_sauce';

export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  slow: 'performance_glitch_user',
} as const;
