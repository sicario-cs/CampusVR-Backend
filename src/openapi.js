// The description of the API (OpenAPI 3) shown by Swagger UI at /api/docs. Update it when an endpoint changes.
const text = (example) => ({
  type: 'object',
  properties: { en: { type: 'string' }, ar: { type: 'string' } },
  example,
});

const placeFields = {
  floor: { type: 'string', example: 'korean-4' },
  name: text({ en: 'AI Lab', ar: 'مختبر الذكاء الاصطناعي' }),
  description: text({ en: 'Lab for AI courses.', ar: 'مختبر لمساقات الذكاء الاصطناعي.' }),
  category: { type: 'string', enum: ['hall', 'classroom', 'lab', 'office', 'facility', 'other'] },
  position: {
    type: 'object',
    properties: { x: { type: 'number' }, y: { type: 'number' }, z: { type: 'number' } },
    example: { x: -9, y: -1.3, z: 10 },
  },
};

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ content: { 'application/json': { schema } } });
const answer = (description, schema) => ({ description, ...(schema && json(schema)) });
const error = (description) => answer(description, ref('Error'));
const body = (schema) => ({ required: true, ...json(schema) });

const placeId = { name: 'id', in: 'path', required: true, schema: { type: 'string' } };
const adminOnly = {
  security: [{ token: [] }],
  errors: { 401: error('Not logged in'), 403: error('Not an administrator') },
};

export default {
  openapi: '3.0.3',
  info: {
    title: 'PPU Campus Explorer API',
    version: '1.0.0',
    description:
      'Accounts and places of the 3D tour of Palestine Polytechnic University.\n\n' +
      '**Admin:** `admin@ppu.local` / `B7Qn9WdMNqNa`\n\n' +
      '**User:** `student@ppu.local` / `Hnx4Pp8KPynS`\n\n' +
      'To try the admin endpoints: call **POST /api/auth/login** with an admin account, copy the `token` from the answer, ' +
      'press **Authorize** and paste it.\n\n' +
      '`/api/auth` and `/api/pois` answer 503 while the database is not connected.',
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Accounts', description: 'Sign up and log in' },
    { name: 'Places', description: 'Guests can read them, only admins can change them' },
    { name: 'Health' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Is the API running, and is the database connected?',
        responses: { 200: answer('State of the API', ref('Health')) },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Accounts'],
        summary: 'Create an account (always a normal user)',
        requestBody: body(ref('Register')),
        responses: {
          201: answer('Account created', ref('Session')),
          400: error('Missing or invalid fields'),
          409: error('The email is already used'),
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Accounts'],
        summary: 'Log in',
        requestBody: body(ref('Login')),
        responses: {
          200: answer('Logged in', ref('Session')),
          400: error('Missing fields'),
          401: error('Wrong email or password'),
        },
      },
    },
    '/api/pois': {
      get: {
        tags: ['Places'],
        summary: 'List the places',
        parameters: [
          {
            name: 'floor',
            in: 'query',
            description: 'Only the places of this floor',
            schema: { type: 'string', enum: ['building-c-3', 'korean-4'] },
          },
        ],
        responses: { 200: answer('The places', { type: 'array', items: ref('Place') }) },
      },
      post: {
        tags: ['Places'],
        summary: 'Add a place (admin)',
        security: adminOnly.security,
        requestBody: body(ref('PlaceInput')),
        responses: {
          201: answer('Place added', ref('Place')),
          400: error('Missing or invalid fields'),
          ...adminOnly.errors,
        },
      },
    },
    '/api/pois/{id}': {
      parameters: [placeId],
      get: {
        tags: ['Places'],
        summary: 'Get one place',
        responses: { 200: answer('The place', ref('Place')), 400: error('Invalid id'), 404: error('Not found') },
      },
      put: {
        tags: ['Places'],
        summary: 'Edit a place (admin)',
        security: adminOnly.security,
        requestBody: body(ref('PlaceInput')),
        responses: {
          200: answer('Place edited', ref('Place')),
          400: error('Invalid id or fields'),
          ...adminOnly.errors,
          404: error('Not found'),
        },
      },
      delete: {
        tags: ['Places'],
        summary: 'Delete a place (admin)',
        security: adminOnly.security,
        responses: {
          204: answer('Place deleted'),
          400: error('Invalid id'),
          ...adminOnly.errors,
          404: error('Not found'),
        },
      },
    },
  },
  components: {
    securitySchemes: { token: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { error: { type: 'string' } } },
      Health: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'ok' },
          database: { type: 'string', enum: ['connected', 'disconnected'] },
        },
      },
      Register: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', maxLength: 60, example: 'Sara' },
          email: { type: 'string', format: 'email', example: 'sara@example.com' },
          password: { type: 'string', minLength: 8, example: 'password123' },
        },
      },
      Login: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'sara@example.com' },
          password: { type: 'string', example: 'password123' },
        },
      },
      Session: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'Valid for 8 hours' },
          user: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              email: { type: 'string' },
              role: { type: 'string', enum: ['user', 'admin'] },
            },
          },
        },
      },
      PlaceInput: { type: 'object', required: ['floor', 'name', 'position'], properties: placeFields },
      Place: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          ...placeFields,
          order: { type: 'number' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
};
