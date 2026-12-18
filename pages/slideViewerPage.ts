import type { Page } from '@playwright/test';
import { AlgorithmSidePanel } from './algorithmPanel';

export class SlideViewerPage {
    constructor(private readonly page: Page) {}

    private readonly algorithmMenu = this.page.getByRole('menuitem', { name: 'bar-chart' }).getByLabel('bar-chart');

    async openAlgorithms() {
        await this.algorithmMenu.click();
        return new AlgorithmSidePanel(this.page);
    }
}
