import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => {
  app = await startTestServer({MOCK_NOW: '2026-01-04T09:00:00'});
});
after(async () => { await app.stop(); });

const findByTitle = async (title) => (await app.listBookings()).find((item) => item.title === title);

test('S1: đặt lịch cho buổi họp sắp tới', async () => {
  const response = await app.book({date: '2026-01-05', title: 'S1: Buổi sắp tới'});
  assert.equal(response.status, 201);
});

test('S2: hủy được lịch chưa bắt đầu', async () => {
  const created = await app.book({date: '2026-01-06', title: 'S2: Chưa bắt đầu'});
  assert.equal(created.status, 201);
  const target = await findByTitle('S2: Chưa bắt đầu');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);
});

test('S3: khung giờ đã hủy đặt lại được', async () => {
  const created = await app.book({date: '2026-01-07', title: 'S3: Đặt lần 1'});
  assert.equal(created.status, 201);
  const target = await findByTitle('S3: Đặt lần 1');
  const cancelled = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelled.status, 200);
  const rebooked = await app.book({date: '2026-01-07', title: 'S3: Đặt lại'});
  assert.equal(rebooked.status, 201);
});

test('S4: hủy lịch đã qua bị từ chối', async () => {
  const created = await app.book({date: '2020-03-02', title: 'S4: Đã qua'});
  assert.equal(created.status, 201);
  const target = await findByTitle('S4: Đã qua');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
});

test('S5: hủy lịch đúng vào lúc "bây giờ" bị từ chối (ranh giới)', async () => {
  const created = await app.book({
    date: '2026-01-04',
    startTime: '09:00',
    endTime: '10:00',
    title: 'S5: Đúng lúc bây giờ',
  });
  assert.equal(created.status, 201);
  const target = await findByTitle('S5: Đúng lúc bây giờ');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
});
