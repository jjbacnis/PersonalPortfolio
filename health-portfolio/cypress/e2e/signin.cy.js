describe("SignIn", () => {
  it("tests SignIn", () => {
    cy.viewport(1473, 914);
    cy.visit("http://localhost:5173/");
    cy.get("li:nth-of-type(7) > a").click();
    cy.get("#auth-email").click();
    cy.get("#auth-email").type("john.cena@example.com");
    cy.get("#auth-password").click();
    cy.get("#auth-password").type("123456");
    cy.get("main button").click();
  });
});