const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const tid = id => By.css(`[data-testid="${id}"]`);

describe('Todo app (Selenium)', function () {
  let driver;

  before(async () => {
    const options = new chrome.Options().addArguments('--headless=new', '--window-size=1280,900');
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
    await driver.manage().setTimeouts({ implicit: 0 }); // prefer explicit waits
  });

  after(async () => { if (driver) await driver.quit(); });

  const waitVisible = async locator => {
    const el = await driver.wait(until.elementLocated(locator), 5000);
    await driver.wait(until.elementIsVisible(el), 5000);
    return el;
  };

  const login = async (u = 'admin', p = '1234') => {
    await driver.findElement(tid('username')).sendKeys(u);
    await driver.findElement(tid('password')).sendKeys(p);
    await driver.findElement(tid('login-btn')).click();
  };

  beforeEach(async () => { await driver.get(BASE_URL); });

  it('rejects invalid credentials', async () => {
    await login('admin', 'wrong');
    const err = await driver.findElement(tid('error'));
    await driver.wait(until.elementTextIs(err, 'Invalid credentials'), 5000);
  });

  it('add, complete and delete a todo', async () => {
    await login();
    await waitVisible(tid('new-todo'));

    for (const text of ['Learn Selenium', 'Write tests']) {
      await driver.findElement(tid('new-todo')).sendKeys(text);
      await driver.findElement(tid('add-btn')).click();
    }
    let items = await driver.findElements(tid('todo-item'));
    assert.strictEqual(items.length, 2);
    assert.strictEqual(await driver.findElement(tid('count')).getText(), '2 items left');

    await items[0].findElement(By.css('input[type=checkbox]')).click();
    items = await driver.findElements(tid('todo-item'));
    assert.match(await items[0].getAttribute('class'), /done/);
    assert.strictEqual(await driver.findElement(tid('count')).getText(), '1 item left');

    await items[1].findElement(By.css('button[aria-label=Delete]')).click();
    items = await driver.findElements(tid('todo-item'));
    assert.strictEqual(items.length, 1);
  });

  it('logout returns to login', async () => {
    await login();
    await waitVisible(tid('logout-btn'));
    await driver.findElement(tid('logout-btn')).click();
    await waitVisible(tid('login-btn'));
  });
});
