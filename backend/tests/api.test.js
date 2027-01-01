import assert from 'node:assert/strict';
import { after, before, describe, it, mock } from 'node:test';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret-key-with-at-least-32-characters';

const { app } = await import('../src/app.js');
const { normalizeAbn } = await import('../src/controllers/authController.js');
const { User } = await import('../src/models/User.js');

function makeUserDoc(overrides = {}) {
  const doc = {
    _id: '507f1f77bcf86cd799439011',
    id: '507f1f77bcf86cd799439011',
    name: 'Sam Taylor',
    email: 'sam@contractor.com.au',
    role: 'trade',
    companyName: 'Cooling Co',
    abn: '48612345789',
    isActive: true,
    async save() {
      return this;
    },
    toJSON() {
      return {
        _id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        companyName: this.companyName,
        abn: this.abn,
        isActive: this.isActive,
      };
    },
    ...overrides,
  };
  return doc;
}

describe('AirVault API', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    mock.restoreAll();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('normalizes valid 11-digit ABNs and rejects invalid input', () => {
    assert.deepEqual(normalizeAbn('48 612 345 789'), {
      valid: true,
      value: '48612345789',
    });
    assert.deepEqual(normalizeAbn(''), { valid: true, value: '' });
    assert.equal(normalizeAbn('1234').valid, false);
    assert.equal(normalizeAbn(12345678901).valid, false);
  });

  it('returns degraded health when database is disconnected and 404 on unknown routes', async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 503);
    const health = await healthRes.json();
    assert.equal(health.status, 'degraded');

    const notFoundRes = await fetch(`${baseUrl}/unknown-route`);
    assert.equal(notFoundRes.status, 404);
  });

  it('rejects invalid registration input and unauthenticated profile updates', async () => {
    const badRegister = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'bad-email',
        password: '123',
      }),
    });
    assert.equal(badRegister.status, 400);

    const unauthPatch = await fetch(`${baseUrl}/auth/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'New Name' }),
    });
    assert.equal(unauthPatch.status, 401);
  });

  it('allows authenticated users to update only safe profile fields', async () => {
    const tradeUser = makeUserDoc();
    const findStub = mock.method(User, 'findById', async () => tradeUser);
    const token = jwt.sign({ role: 'trade' }, process.env.JWT_SECRET, {
      subject: tradeUser.id,
      expiresIn: '10m',
    });

    try {
      const res = await fetch(`${baseUrl}/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: 'Sam Updated',
          companyName: 'Sydney Air Pty Ltd',
          abn: '11 222 333 444',
          role: 'admin',
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.user.name, 'Sam Updated');
      assert.equal(data.user.companyName, 'Sydney Air Pty Ltd');
      assert.equal(data.user.abn, '11222333444');
      assert.equal(data.user.role, 'trade');
    } finally {
      findStub.mock.restore();
    }
  });

  it('enforces admin authorization and protects self-account modifications', async () => {
    const unauthRes = await fetch(`${baseUrl}/admin/users`);
    assert.equal(unauthRes.status, 401);

    const tradeUser = makeUserDoc({ role: 'trade' });
    const tradeToken = jwt.sign({ role: 'trade' }, process.env.JWT_SECRET, {
      subject: tradeUser.id,
      expiresIn: '10m',
    });

    let findStub = mock.method(User, 'findById', async () => tradeUser);
    try {
      const forbiddenRes = await fetch(`${baseUrl}/admin/users`, {
        headers: { Authorization: `Bearer ${tradeToken}` },
      });
      assert.equal(forbiddenRes.status, 403);
    } finally {
      findStub.mock.restore();
    }

    const adminUser = makeUserDoc({
      _id: '507f1f77bcf86cd799439099',
      id: '507f1f77bcf86cd799439099',
      email: 'admin@airvault.local',
      role: 'admin',
    });
    const targetUser = makeUserDoc({
      _id: '507f1f77bcf86cd799439022',
      id: '507f1f77bcf86cd799439022',
      email: 'tech@airvault.local',
      role: 'trade',
    });
    const adminToken = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, {
      subject: adminUser.id,
      expiresIn: '10m',
    });

    findStub = mock.method(User, 'findById', async (id) => {
      if (id === adminUser.id) return adminUser;
      if (id === targetUser.id) return targetUser;
      return null;
    });

    try {
      const badIdRes = await fetch(`${baseUrl}/admin/users/not-valid-id`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isActive: false }),
      });
      assert.equal(badIdRes.status, 400);

      const selfDeactivateRes = await fetch(
        `${baseUrl}/admin/users/${adminUser.id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ isActive: false }),
        },
      );
      assert.equal(selfDeactivateRes.status, 400);

      const updateRes = await fetch(
        `${baseUrl}/admin/users/${targetUser.id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ role: 'admin', isActive: false }),
        },
      );
      assert.equal(updateRes.status, 200);
      const updatedBody = await updateRes.json();
      assert.equal(updatedBody.user.role, 'admin');
      assert.equal(updatedBody.user.isActive, false);
    } finally {
      findStub.mock.restore();
    }
  });
});
