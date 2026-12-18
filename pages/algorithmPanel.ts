import { expect, type Page } from '@playwright/test';

export class AlgorithmSidePanel {
    constructor(private readonly page: Page) {}

    private readonly header = this.page.locator('.ant-collapse-header').filter({ hasText: 'Algorithms' });
    private readonly content = this.header.locator('..').locator('.ant-collapse-content').first();
    readonly status = this.content.getByText(/^(Processing|Ready)$/);
    private readonly runButton = this.page.getByRole('button', { name: 'Run algorithm' });
    private readonly algorithmDropdown = this.page.getByRole('combobox', { name: '* Select algorithm' });
    private readonly nextButton = this.page.getByRole('button', { name: 'Next' });

    analysis(label: string) {
        return this.content.getByText(label);
    }

    async runIfNeeded(algorithm: string, label: string) {
        if (await this.header.getAttribute('aria-expanded') === 'false') {
            await this.header.click();
        }
        await expect(this.header).toHaveAttribute('aria-expanded', 'true');

        // A shared demo slide can already have an analysis in progress.
        const existing = this.analysis(label);
        await expect(this.runButton.or(existing).filter({ visible: true }).first()).toBeVisible();
        if (await existing.isVisible()) return;

        await this.runButton.click();
        await this.algorithmDropdown.click();
        await this.page.getByTitle(algorithm, { exact: true }).click();
        await this.nextButton.click();
    }
}
