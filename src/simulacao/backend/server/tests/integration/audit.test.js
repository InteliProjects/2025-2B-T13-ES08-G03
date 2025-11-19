const request = require('supertest');
const app = require('../../src/app');

describe('Audit - Smoke Tests de Integração', () => {
  test('AUD-01: Deve responder ao endpoint de health da API', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('status');
    expect(response.body).toHaveProperty('timestamp');
  });
});
