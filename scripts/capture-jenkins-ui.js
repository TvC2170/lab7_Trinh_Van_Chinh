'use strict';

const path = require('node:path');
const { chromium } = require('playwright');

async function main() {
  const out = path.resolve('screenshots');
  const jenkinsUrl = process.env.JENKINS_URL || 'http://127.0.0.1:8080';
  const sonarUrl = process.env.SONAR_URL || 'http://127.0.0.1:9000';
  const nexusUrl = process.env.NEXUS_URL || 'http://127.0.0.1:8081';
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(`${jenkinsUrl}/login`, { waitUntil: 'domcontentloaded' });
    if (await page.locator('input[name="j_username"]').count()) {
      await page.locator('input[name="j_username"]').fill(process.env.JENKINS_ADMIN_ID || 'admin');
      await page.locator('input[name="j_password"]').fill(process.env.JENKINS_ADMIN_PASSWORD || 'admin123');
      await page.locator('button[name="Submit"], input[name="Submit"]').first().click();
      await page.waitForLoadState('domcontentloaded').catch(() => {});
    }

    await page.goto(`${jenkinsUrl}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(out, '02-jenkins-dashboard.png'), fullPage: true });

    const job = `${jenkinsUrl}/job/DevOps-Lab7-CI-Pipeline/lastBuild`;
    await page.goto(`${job}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(out, '03-pipeline-stage-view.png'), fullPage: true });

    await page.goto(`${job}/console`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, '04-console-output.png'), fullPage: true });

    await page.goto(`${job}/testReport/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, '05-test-results.png'), fullPage: true });

    await page.goto(`${job}/artifact/sample-java-app/target/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, '06-artifacts.png'), fullPage: true });

    const nexusContext = await browser.newContext({
      viewport: { width: 1600, height: 1000 },
      httpCredentials: { username: process.env.NEXUS_USERNAME || 'admin', password: process.env.NEXUS_PASSWORD || '' },
    });
    const nexusPage = await nexusContext.newPage();
    await nexusPage.goto(`${nexusUrl}/#browse/browse:maven-snapshots`, { waitUntil: 'domcontentloaded' });
    await nexusPage.waitForTimeout(3500);
    await nexusPage.screenshot({ path: path.join(out, '07-nexus-artifact.png'), fullPage: true });
    await nexusContext.close();

    const sonarPage = await context.newPage();
    await sonarPage.goto(`${sonarUrl}/sessions/new`, { waitUntil: 'domcontentloaded' });
    if (await sonarPage.locator('input[name="login"]').count()) {
      await sonarPage.locator('input[name="login"]').fill('admin');
      await sonarPage.locator('input[name="password"]').fill(process.env.SONAR_ADMIN_PASSWORD || 'admin12345');
      await sonarPage.locator('button[type="submit"]').click();
    }
    await sonarPage.waitForTimeout(1200);
    await sonarPage.goto(`${sonarUrl}/dashboard?id=devops-lab7`, { waitUntil: 'domcontentloaded' });
    await sonarPage.waitForTimeout(2500);
    await sonarPage.screenshot({ path: path.join(out, '08-sonarqube-dashboard.png'), fullPage: false });
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
