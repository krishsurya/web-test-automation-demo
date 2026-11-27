const tid = id => `[data-testid="${id}"]`;

const login = (u = 'admin', p = '1234') => {
  cy.get(tid('username')).type(u);
  cy.get(tid('password')).type(p);
  cy.get(tid('login-btn')).click();
};

describe('Login', () => {
  beforeEach(() => cy.visit('/'));

  it('rejects invalid credentials', () => {
    login('admin', 'wrong');
    cy.get(tid('error')).should('have.text', 'Invalid credentials');
  });

  it('accepts valid credentials', () => {
    login();
    cy.contains('h1', 'Todos').should('be.visible');
  });
});

describe('Todos', () => {
  beforeEach(() => {
    cy.visit('/');
    login();
  });

  const add = text => {
    cy.get(tid('new-todo')).type(text);
    cy.get(tid('add-btn')).click();
  };

  it('add, complete and delete a todo', () => {
    add('Learn Cypress');
    add('Write tests');
    cy.get(tid('todo-item')).should('have.length', 2);
    cy.get(tid('count')).should('have.text', '2 items left');

    cy.get(tid('todo-item')).first().find('input[type=checkbox]').check();
    cy.get(tid('todo-item')).first().should('have.class', 'done');
    cy.get(tid('count')).should('have.text', '1 item left');

    cy.get(tid('todo-item')).eq(1).find('button[aria-label=Delete]').click();
    cy.get(tid('todo-item')).should('have.length', 1);
  });

  it('supports Enter key and ignores empty input', () => {
    cy.get(tid('add-btn')).click();
    cy.get(tid('todo-item')).should('not.exist');
    cy.get(tid('new-todo')).type('Via Enter{enter}');
    cy.get(tid('todo-item')).should('contain.text', 'Via Enter');
  });

  it('logout returns to login', () => {
    add('Temp');
    cy.get(tid('logout-btn')).click();
    cy.get(tid('login-btn')).should('be.visible');
  });
});
