import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import Application from '../src/models/Application.js';

describe('application API with MongoDB', () => {
  let mongo;
  let app;

  before(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    app = createApp({ ApplicationModel: Application });
  });

  after(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('persists, updates, validates, lists and deletes an application', async () => {
    const created = await request(app).post('/api/applications').send({
      company: 'Northstar',
      role: 'Developer Intern',
      status: 'Applied',
      appliedDate: '2026-03-01',
      location: 'Remote',
    });

    assert.equal(created.status, 201);
    assert.equal(created.body.company, 'Northstar');
    assert.ok(created.body._id);

    const list = await request(app).get('/api/applications');
    assert.equal(list.status, 200);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0]._id, created.body._id);

    const updated = await request(app).put(`/api/applications/${created.body._id}`).send({
      company: 'Northstar',
      role: 'Frontend Intern',
      status: 'Interview',
      appliedDate: '2026-03-01',
      location: 'Remote',
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.role, 'Frontend Intern');
    assert.equal(updated.body.status, 'Interview');

    const invalid = await request(app).post('/api/applications').send({
      company: 'Northstar',
      role: 'Developer Intern',
      status: 'In progress',
    });
    assert.equal(invalid.status, 400);

    const deleted = await request(app).delete(`/api/applications/${created.body._id}`);
    assert.equal(deleted.status, 204);
    assert.deepEqual((await request(app).get('/api/applications')).body, []);
  });
});
