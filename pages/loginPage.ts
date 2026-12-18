import { expect, type Page } from '@playwright/test';

export class LoginPage {
    constructor(private readonly page: Page) {}

    private readonly loginButton = this.page.getByRole('button', { name: 'Log in' });
    private readonly emailField = this.page.getByRole('textbox', { name: 'Email address' });
    private readonly greeting = this.page.locator('div[class*="page-header"] > p');
    private readonly passwordField = this.page.getByRole('textbox', { name: 'Password' });
    private readonly signInButton = this.page.getByRole('button', { name: 'SIGN IN' });

    async login(email: string, password: string, firstName: string) {
        await this.page.goto('/');
        // The platform can redirect straight to the sign-in form.
        await expect(this.loginButton.or(this.emailField).filter({ visible: true }).first()).toBeVisible();
        if (!await this.emailField.isVisible()) await this.loginButton.click();
        await this.emailField.fill(email);
        await this.passwordField.fill(password);
        await this.signInButton.click();

        await expect(this.greeting).toHaveText(`Hello ${firstName}`, { timeout: 15_000 });
    }
}
