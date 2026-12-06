describe("EditOneProject", () => {
  it("tests EditOneProject", () => {
    cy.viewport(1473, 914);
    cy.visit("http://localhost:5173/");
    cy.get("li:nth-of-type(7) > a").click();
    cy.get("#auth-email").click();
    cy.get("#auth-email").type("john.cena@example.com");
    cy.get("#auth-password").click();
    cy.get("#auth-password").type("123456");
    cy.get("main button").click();
    cy.get("li.account-menu > button").click();
    cy.get("li.account-menu a").click();
    cy.get("div.admin-tabs > button:nth-of-type(2)").click();
    cy.get("button.admin-edit").click();
    cy.get("#admin-description").click();
    cy.get("#admin-description").type("This has been edited.");
    cy.get("div.admin-form-card button:nth-of-type(1)").click();
  });
});
