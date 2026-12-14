/** Where the saved login session is kept between the setup step and the tests. Never committed. */
export const STORAGE_STATE = '.auth/standard-user.json';

/** A browser with no session at all, for tests about logging in. */
export const SIGNED_OUT = { cookies: [], origins: [] };
