import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/todo.page';

test.beforeEach(async ({ request }) => {
  await request.post('/api/reset');
});

test('hiển thị danh sách công việc ban đầu', async ({ page }) => {
  const todoPage = new TodoPage(page);

  await todoPage.open();

  await expect(todoPage.task('Học locator trong Playwright')).toBeVisible();
  await expect(todoPage.task('Viết test case đầu tiên')).toBeVisible();
  await expect(todoPage.taskCount).toHaveText('2 công việc');
});

test('thêm một công việc mới', async ({ page }) => {
  const todoPage = new TodoPage(page);

  await todoPage.open();
  await todoPage.addTask('Học assertion trong Playwright');

  await expect(todoPage.task('Học assertion trong Playwright')).toBeVisible();
  await expect(todoPage.taskCount).toHaveText('3 công việc');
});

test('không cho phép thêm công việc rỗng', async ({ page }) => {
  const todoPage = new TodoPage(page);

  await todoPage.open();
  await todoPage.addButton.click();

  await expect(todoPage.errorMessage).toHaveText('Tên công việc là bắt buộc');
  await expect(todoPage.taskCount).toHaveText('2 công việc');
});

test('hoàn thành và xóa công việc', async ({ page }) => {
  const todoPage = new TodoPage(page);
  const title = 'Học locator trong Playwright';

  await todoPage.open();
  await todoPage.completeTask(title);
  await expect(todoPage.task(title)).toHaveClass(/completed/);

  await todoPage.deleteTask(title);
  await expect(todoPage.task(title)).toHaveCount(0);
  await expect(todoPage.taskCount).toHaveText('1 công việc');
});
