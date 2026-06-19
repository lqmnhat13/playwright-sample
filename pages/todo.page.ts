import { expect, type Locator, type Page } from '@playwright/test';

export class TodoPage {
  readonly taskInput: Locator;
  readonly addButton: Locator;
  readonly taskList: Locator;
  readonly taskCount: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.taskInput = page.getByLabel('Tên công việc');
    this.addButton = page.getByRole('button', { name: 'Thêm công việc' });
    this.taskList = page.getByRole('list');
    this.taskCount = page.getByText(/\d+ công việc/);
    this.errorMessage = page.getByRole('alert');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.page.getByRole('heading', {
      name: 'Danh sách học Automation',
    })).toBeVisible();
  }

  async addTask(title: string): Promise<void> {
    await this.taskInput.fill(title);
    await this.addButton.click();
  }

  task(title: string): Locator {
    return this.taskList.getByText(title, { exact: true });
  }

  async completeTask(title: string): Promise<void> {
    const item = this.task(title).locator('..');
    await item.getByRole('checkbox').check();
  }

  async deleteTask(title: string): Promise<void> {
    await this.page.getByRole('button', { name: `Xóa ${title}` }).click();
  }
}
