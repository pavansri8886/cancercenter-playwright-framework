import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export default defineConfig({
    testDir: './tests',
    timeout: 60_000,
    expect: { timeout: 10_000 },
    // Both workflows use the same demo account.
    workers: 1,
    use: {
        baseURL: process.env.BASE_URL || 'https://platform.cancercenter.ai',
        headless: !!process.env.CI,
        actionTimeout: 15_000,
        navigationTimeout: 50_000,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
        video: 'retain-on-failure',
    },
    reporter: [
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
        ['junit', { outputFile: 'results/results.xml' }],
        ['list'],
    ],
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ],
});
