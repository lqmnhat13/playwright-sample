import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  const response = await request.post('/api/reset');
  expect(response.ok()).toBeTruthy();
});

test('GET trả về danh sách công việc', async ({ request }) => {
  const response = await request.get('/api/tasks');

  expect(response.status()).toBe(200);
  const tasks = await response.json();
  expect(tasks).toHaveLength(2);
  expect(tasks[0]).toEqual(expect.objectContaining({
    id: expect.any(Number),
    title: expect.any(String),
    completed: expect.any(Boolean),
  }));
});

test('POST tạo công việc mới', async ({ request }) => {
  const response = await request.post('/api/tasks', {
    data: { title: 'Học API automation' },
  });

  expect(response.status()).toBe(201);
  await expect(response.json()).resolves.toMatchObject({
    title: 'Học API automation',
    completed: false,
  });
});

test('POST từ chối tên công việc rỗng', async ({ request }) => {
  const response = await request.post('/api/tasks', {
    data: { title: '   ' },
  });

  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toEqual({
    message: 'Tên công việc là bắt buộc',
  });
});

test('PATCH cập nhật trạng thái công việc', async ({ request }) => {
  const response = await request.patch('/api/tasks/1', {
    data: { completed: true },
  });

  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toMatchObject({
    id: 1,
    completed: true,
  });
});

test('DELETE xóa công việc', async ({ request }) => {
  const deleteResponse = await request.delete('/api/tasks/1');
  expect(deleteResponse.status()).toBe(204);

  const listResponse = await request.get('/api/tasks');
  const tasks = await listResponse.json();
  expect(tasks).toHaveLength(1);
  expect(tasks.find((task: { id: number }) => task.id === 1)).toBeUndefined();
});
