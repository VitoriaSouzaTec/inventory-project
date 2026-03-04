// cypress/e2e/products.cy.js

describe('Products Page', () => {
  beforeEach(() => cy.visit('/products'))

  it('displays products table', () => {
    cy.get('table').should('exist')
  })

  it('has new product button', () => {
    cy.contains('button', '+ New Product').should('exist')
  })

  it('page loads successfully', () => {
    cy.url().should('include', '/products')
    cy.get('body').should('not.have.class', 'error')
  })
})

describe('Production Simulation', () => {
  beforeEach(() => cy.visit('/production'))

  it('shows simulation results', () => {
    cy.get('table, .empty-state').should('exist')
  })

  it('page loads successfully', () => {
    cy.url().should('include', '/production')
  })

  it('recalculate button exists and is clickable', () => {
    cy.contains('button', '🔄 Recalculate').should('exist').click()
    cy.get('table, .empty-state').should('exist')
  })
})

describe('Raw Materials Page', () => {
  beforeEach(() => cy.visit('/raw-materials'))

  it('displays raw materials table', () => {
    cy.get('table').should('exist')
  })

  it('has new material button', () => {
    cy.contains('button', '+ New Raw Material').should('exist')
  })

  it('page loads successfully', () => {
    cy.url().should('include', '/raw-materials')
  })
})
