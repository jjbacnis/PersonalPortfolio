describe("COMP229-Assignment4-SignUp", () => {
  it("tests COMP229-Assignment4-SignUp", () => {
    cy.viewport(1473, 914);
    cy.visit("http://localhost:5173/");
    cy.get("li:nth-of-type(8) > a").click();
    cy.get("#signup-first-name").click();
    cy.get("#signup-first-name").type("John");
    cy.get("#signup-last-name").click();
    cy.get("#signup-last-name").type("Cena");
    cy.get("#auth-email").click();
    cy.get("#auth-email").type("john.cena@example.com");
    cy.get("#auth-password").click();
    cy.get("#auth-password").type("123456");
    cy.get("#auth-confirm-password").click();
    cy.get("#auth-confirm-password").type("123456");
    cy.get("main button").click();
  });
});