const { test, expect } = require('@playwright/test');

// Page Object Model
class TodoPage {
  constructor(page) {
    this.page = page;
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.loginBtn = page.getByTestId('login-btn');
    this.error = page.getByTestId('error');
    this.newTodo = page.getByTestId('new-todo');
    this.addBtn = page.getByTestId('add-btn');
    this.items = page.getByTestId('todo-item');
    this.count = page.getByTestId('count');
  }
  async goto() { await this.page.goto('/'); }
  async login(u = 'admin', p = '1234') {
    await this.username.fill(u);
    await this.password.fill(p);
    await this.loginBtn.click();
  }
  async add(text) {
    await this.newTodo.fill(text);
    await this.addBtn.click();
  }
}

test.describe('Login', () => {
  test('rejects invalid credentials', async ({ page }) => {
    const app = new TodoPage(page);
    await app.goto();
    await app.login('admin', 'wrong');
    await expect(app.error).toHaveText('Invalid credentials');
  });

  test('accepts valid credentials', async ({ page }) => {
    const app = new TodoPage(page);
    await app.goto();
    await app.login();
    await expect(page.getByRole('heading', { name: 'Todos' })).toBeVisible();
  });
});

test.describe('Todos', () => {
  let app;
  test.beforeEach(async ({ page }) => {
    app = new TodoPage(page);
    await app.goto();
    await app.login();
  });

  test('add, complete and delete a todo', async () => {
    await app.add('Learn Playwright');
    await app.add('Write tests');
    await expect(app.items).toHaveCount(2);
    await expect(app.count).toHaveText('2 items left');

    await app.items.first().getByRole('checkbox').check();
    await expect(app.items.first()).toHaveClass(/done/);
    await expect(app.count).toHaveText('1 item left');

    await app.items.nth(1).getByRole('button', { name: 'Delete' }).click();
    await expect(app.items).toHaveCount(1);
  });

  test('ignores empty input and supports Enter key', async () => {
    await app.addBtn.click();
    await expect(app.items).toHaveCount(0);
    await app.newTodo.fill('Via Enter');
    await app.newTodo.press('Enter');
    await expect(app.items).toHaveText(/Via Enter/);
  });

  test('logout clears state', async ({ page }) => {
    await app.add('Temp');
    await page.getByTestId('logout-btn').click();
    await expect(app.loginBtn).toBeVisible();
  });
});
