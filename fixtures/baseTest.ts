import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { FileListPage } from '../pages/fileListPage';

export const test = base.extend<{ fileList: FileListPage }>({
    fileList: async ({ page }, use) => {
        const { TEST_EMAIL, TEST_PASSWORD, FIRST_NAME } = process.env;
        if (!TEST_EMAIL || !TEST_PASSWORD || !FIRST_NAME) {
            throw new Error('Set TEST_EMAIL, TEST_PASSWORD and FIRST_NAME in .env or CI secrets.');
        }

        await new LoginPage(page).login(TEST_EMAIL, TEST_PASSWORD, FIRST_NAME);
        await use(new FileListPage(page));
    },
});

export { expect } from '@playwright/test';
