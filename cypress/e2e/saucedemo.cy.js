describe('Login Feature', () => {
  beforeEach(() => {
    cy.fixture('users').as('users');
  });
  it('Successful Login', function() {
    cy.login(this.users.standard.username, this.users.standard.password);
    cy.url().should('include', '/inventory.html');
    cy.get('.inventory_container').should('be.visible');
  });

  it('Failed Login - Locked Out User', function() {
    cy.login(this.users.locked.username, this.users.locked.password);
    cy.get('[data-test="error"]').should('be.visible')
      .and('contain', 'Sorry, this user has been locked out');
  });
});


describe('Inventory Page Functionality', () => {
  beforeEach(() => {
   cy.login('standard_user', 'secret_sauce');
  });
    it('Add Item to Cart', () => {
        cy.contains('Sauce Labs Backpack').parents('.inventory_item').find('button').click();
        cy.get('.shopping_cart_badge').should('contain', '1');
        cy.contains('Sauce Labs Backpack').parents('.inventory_item').find('button').should('contain', 'Remove');
    });
    it('Product Sorting (High to Low)', () => {
        cy.get('[data-test="product_sort_container"]').select('hilo');
        cy.get('.inventory_item_price').then(Sprices => {
            const priceArray = [...Sprices].map(p => parseFloat(p.innerText.replace('$', '')));
            const sortedArray = [...priceArray].sort((a, b) => b - a);
            expect(priceArray).to.deep.equal(sortedArray);
        });
    });
});

describe('Checkout Process', () => {
  beforeEach(() => {
    
    cy.login('standard_user', 'secret_sauce');
  });
  it('Complete a Purchase', () => {
    cy.contains('Sauce Labs Backpack').parents('.inventory_item').find('button').click();

    cy.get('.shopping_cart_link').click();
    cy.get('cart_item').should('contain', 'Sauce Labs Backpack');
    cy.get('[data-test="checkout"]').click();

    cy.get('[data-test="firstName"]').type('Alex');
    cy.get('[data-test="lastName"]').type('Roul');
    cy.get('[data-test="postalCode"]').type('12345');
    cy.get('[data-test="continue"]').click();

    cy.get('summary_total_label').should('contain', 'Total:');
    cy.get('[data-test="finish"]').click();

    cy.url().should('include', '/checkout-complete.html');
    cy.get('.complete-header').should('contain', 'THANK YOU FOR YOUR ORDER');
  });
});
