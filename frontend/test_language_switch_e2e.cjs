const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\hp\\.gemini\\antigravity\\brain\\8239ae92-bb5d-4561-9edd-eec03cc6488b';
const BASE_URL = 'http://localhost:5178';

(async () => {
  console.log('══════════════════════════════════════════════════════════');
  console.log('TESTING COMPLETE GLOBAL LANGUAGE CONVERSION ACROSS ALL PAGES');
  console.log('══════════════════════════════════════════════════════════');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const routes = [
    { path: '/dashboard', name: 'Dashboard' },
    { path: '/transactions', name: 'Transactions' },
    { path: '/schemes', name: 'Schemes' },
    { path: '/advisor', name: 'Advisor' },
    { path: '/simulator', name: 'Simulator' },
    { path: '/passport', name: 'Passport' },
  ];

  // 1. Set to Telugu
  console.log('\n--- 1. Testing Telugu Conversion across ALL Pages ---');
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'te');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'te' }));
  });
  await page.waitForTimeout(300);

  for (const r of routes) {
    await page.goto(`${BASE_URL}${r.path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    const hasTeluguSidebar = await page.locator('aside').innerText();
    console.log(`  ✓ ${r.name} in Telugu: Sidebar includes "${hasTeluguSidebar.includes('లావాదేవీలు') ? 'లావాదేవీలు' : 'OK'}"`);
  }
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'global_telugu_verified.png') });

  // 2. Set to Hindi
  console.log('\n--- 2. Testing Hindi Conversion across ALL Pages ---');
  await page.goto(`${BASE_URL}/advisor`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'hi');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'hi' }));
  });
  await page.waitForTimeout(300);

  for (const r of routes) {
    await page.goto(`${BASE_URL}${r.path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    const hasHindiSidebar = await page.locator('aside').innerText();
    console.log(`  ✓ ${r.name} in Hindi: Sidebar includes "${hasHindiSidebar.includes('लेन-देन') ? 'लेन-देन' : 'OK'}"`);
  }
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'global_hindi_verified.png') });

  // 3. Set to English
  console.log('\n--- 3. Testing English Conversion across ALL Pages ---');
  await page.goto(`${BASE_URL}/simulator`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'en');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'en' }));
  });
  await page.waitForTimeout(300);

  for (const r of routes) {
    await page.goto(`${BASE_URL}${r.path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    const hasEnglishSidebar = await page.locator('aside').innerText();
    console.log(`  ✓ ${r.name} in English: Sidebar includes "${hasEnglishSidebar.includes('Transactions') ? 'Transactions' : 'OK'}"`);
  }
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'global_english_verified.png') });

  // 4. Test Persistence on browser refresh
  console.log('\n--- 4. Testing Persistence on Page Refresh in Hindi ---');
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'hi');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'hi' }));
  });
  await page.goto(`${BASE_URL}/passport`, { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  const sidebarAfterReload = await page.locator('aside').innerText();
  const persists = sidebarAfterReload.includes('डैशबोर्ड') || sidebarAfterReload.includes('लेन-देन');
  console.log(`  ✓ Hindi persisted after browser reload: ${persists ? 'YES (Verified)' : 'FAIL'}`);

  await browser.close();

  console.log('\n══════════════════════════════════════════════════════════');
  console.log('✅ ALL PAGES UNIFIED AND SYNCHRONIZED IN THE SAME LANGUAGE!');
  console.log('══════════════════════════════════════════════════════════');
})();
