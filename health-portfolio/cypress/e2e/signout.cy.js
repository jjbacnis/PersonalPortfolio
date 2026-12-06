describe("SignOut", () => {
  it("tests SignOut", () => {
    cy.viewport(1473, 914);
    cy.visit("http://localhost:5173/");
    cy.get('a[href="/signin"]').click();
    cy.get("#auth-email").type("john.cena@example.com");
    cy.get("#auth-password").type("123456");
    cy.get('form button[type="submit"]').click();
    cy.get(".account-menu-trigger").click();
    cy.contains(".account-dropdown button", "Sign out").click();
    cy.get('a[href="/signin"]').should("be.visible");
  });
});