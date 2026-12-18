import type { Page } from '@playwright/test';

export class FileListPage {
    constructor(private readonly page: Page) {}

    private readonly searchBox = this.page.getByRole('searchbox', { name: 'Search' });
    private readonly searchButton = this.page.getByRole('button', { name: 'search' });
    private readonly exampleFiles = this.page.getByTestId('file-title-Example-files');
    private readonly myFiles = this.page.getByTestId('file-title-My-Files');

    async searchFile(fileName: string) {
        await this.searchBox.fill(fileName);
        await this.searchButton.click();
    }

    async navigateToExampleFiles() {
        await this.exampleFiles.click();
    }

    async navigateToMyFiles() {
        await this.myFiles.click();
    }

    async openFile(fileName: string) {
        await this.searchFile(fileName);
        await this.page.getByRole('cell', { name: fileName }).dblclick();
    }
}
