import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({ FIREBASE_SERVER_CONFIG: { static: true } });
