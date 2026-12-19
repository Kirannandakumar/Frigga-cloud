import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

const validId = '507f1f77bcf86cd799439011';

function makeApplicationModel() {
  const items = new Map();
  return {
    items,
    find() {
      return {
        sort() {
          return {
            lean: async () => [...items.values()],
          };
        },
      };
    },
    async create(value) {
      const item = { ...value, _id: new mongoose.Types.ObjectId().toString() };
      items.set(item._id, item);
      return item;
    },
    async findByIdAndUpdate(id, value) {
      if (!items.has(id)) return null;
      const item = { ...value, _id: id };
      items.set(id, item);
      return item;
    },
    async findByIdAndDelete(id) {
      const item = items.get(id) ?? null;
      items.delete(id);
      return item;
    },
  };
}

describe('application API', () => {
  it('creates validated applications and returns them in the list', async () => {
    const model = makeApplicationModel();
    const app = createApp({ ApplicationModel: model });
    const created = await request(app)
      .post('/api/applications')
      .send({ company: ' Northstar ', role: 'Developer Intern', status: 'Applied', appliedDate: '2026-03-01' });

    assert.equal(created.status, 201);
    assert.equal(created.body.company, 'Northstar');
    assert.equal(created.body.role, 'Developer Intern');

    const list = await request(app).get('/api/applications');
    assert.equal(list.status, 200);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0]._id, created.body._id);
  });

  it('rejects invalid status, malformed dates, and non-http job links', async () => {
    const app = createApp({ ApplicationModel: makeApplicationModel() });
    const valid = { company: 'Northstar', role: 'Developer Intern' };

    for (const input of [
      { ...valid, status: 'In progress' },
      { ...valid, appliedDate: '2026-02-30' },
      { ...valid, link: 'javascript:alert(1)' },
    ]) {
      const response = await request(app).post('/api/applications').send(input);
      assert.equal(response.status, 400);
      assert.equal(typeof response.body.message, 'string');
    }
  });

  it('validates IDs and reports missing records on update and delete', async () => {
    const app = createApp({ ApplicationModel: makeApplicationModel() });
    assert.equal((await request(app).put('/api/applications/nope').send({})).status, 400);
    assert.equal((await request(app).delete('/api/applications/nope')).status, 400);
    assert.equal((await request(app).put(`/api/applications/${validId}`).send({
      company: 'Northstar',
      role: 'Developer Intern',
    })).status, 404);
    assert.equal((await request(app).delete(`/api/applications/${validId}`)).status, 404);
  });

  it('updates and deletes an existing application', async () => {
    const app = createApp({ ApplicationModel: makeApplicationModel() });
    const created = await request(app).post('/api/applications').send({
      company: 'Northstar',
      role: 'Developer Intern',
    });
    const updated = await request(app).put(`/api/applications/${created.body._id}`).send({
      company: 'Northstar',
      role: 'Frontend Intern',
      status: 'Interview',
      appliedDate: '2026-03-01',
    });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.role, 'Frontend Intern');
    assert.equal(updated.body.status, 'Interview');

    const deleted = await request(app).delete(`/api/applications/${created.body._id}`);
    assert.equal(deleted.status, 204);
    assert.equal((await request(app).get('/api/applications')).body.length, 0);
  });

  it('returns health and a JSON 404 for unknown routes', async () => {
    const app = createApp({ ApplicationModel: makeApplicationModel() });
    assert.deepEqual((await request(app).get('/api/health')).body, { status: 'ok' });
    assert.equal((await request(app).get('/missing')).status, 404);
  });
});
