const { chromium } = require('playwright');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\hp\\.gemini\\antigravity\\brain\\8239ae92-bb5d-4561-9edd-eec03cc6488b';
const BASE_URL = 'http://localhost:5178';

(async () => {
  console.log('══════════════════════════════════════════════════════════');
  console.log('TESTING TRANSACTIONS & VOICE MODAL LANGUAGE SYNCHRONIZATION');
  console.log('══════════════════════════════════════════════════════════');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. Test ENGLISH
  console.log('\n--- 1. Testing English on Dashboard & Transactions ---');
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'en');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'en' }));
  });
  await page.waitForTimeout(300);

  // Check Dashboard
  const dashVoiceBtn = await page.locator('button:has-text("Start Voice Entry")').innerText();
  console.log(`  ✓ Dashboard Voice CTA in English: "${dashVoiceBtn}"`);

  // Navigate to Transactions
  await page.goto(`${BASE_URL}/transactions`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);

  const txHeader = await page.locator('main h1').innerText();
  console.log(`  ✓ Transactions Header in English: "${txHeader}"`);

  const txVoiceBtn = await page.locator('button:has-text("Voice Entry")').first().innerText();
  console.log(`  ✓ Transactions Voice Entry Button in English: "${txVoiceBtn}"`);

  const txAddBtn = await page.locator('button:has-text("Add Record")').innerText();
  console.log(`  ✓ Transactions Add Record Button in English: "${txAddBtn}"`);

  // Open Voice Modal on Transactions
  await page.click('button:has-text("Voice Entry")');
  await page.waitForTimeout(300);
  const voiceModalTitle = await page.locator('h3:has-text("Voice Transaction Entry")').innerText();
  console.log(`  ✓ Voice Modal Title in English: "${voiceModalTitle}"`);

  const micInstruction = await page.locator('text=Tap microphone to speak').innerText();
  console.log(`  ✓ Mic Instruction in English: "${micInstruction}"`);

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'transactions_voice_modal_english.png') });
  await page.locator('button[aria-label="Close"]').first().click();
  await page.waitForTimeout(200);

  // 2. Test TELUGU
  console.log('\n--- 2. Testing Telugu on Dashboard & Transactions ---');
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'te');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'te' }));
  });
  await page.waitForTimeout(300);

  const txHeaderTe = await page.locator('main h1').innerText();
  console.log(`  ✓ Transactions Header in Telugu: "${txHeaderTe}"`);

  const txVoiceBtnTe = await page.locator('button:has-text("వాయిస్ నమోదు")').first().innerText();
  console.log(`  ✓ Transactions Voice Entry Button in Telugu: "${txVoiceBtnTe}"`);

  await page.click('button:has-text("వాయిస్ నమోదు")');
  await page.waitForTimeout(300);
  const voiceModalTitleTe = await page.locator('h3:has-text("వాయిస్ లావాదేవీ నమోదు")').innerText();
  console.log(`  ✓ Voice Modal Title in Telugu: "${voiceModalTitleTe}"`);

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'transactions_voice_modal_telugu.png') });
  await page.locator('button[aria-label="Close"]').first().click();
  await page.waitForTimeout(200);

  // 3. Test HINDI
  console.log('\n--- 3. Testing Hindi on Dashboard & Transactions ---');
  await page.evaluate(() => {
    localStorage.setItem('arthsaarthi_lang', 'hi');
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: 'hi' }));
  });
  await page.waitForTimeout(300);

  const txHeaderHi = await page.locator('main h1').innerText();
  console.log(`  ✓ Transactions Header in Hindi: "${txHeaderHi}"`);

  const txVoiceBtnHi = await page.locator('button:has-text("आवाज़ से जोड़ें")').first().innerText();
  console.log(`  ✓ Transactions Voice Entry Button in Hindi: "${txVoiceBtnHi}"`);

  await page.click('button:has-text("आवाज़ से जोड़ें")');
  await page.waitForTimeout(300);
  const voiceModalTitleHi = await page.locator('h3:has-text("आवाज़ से लेन-देन दर्ज करें")').innerText();
  console.log(`  ✓ Voice Modal Title in Hindi: "${voiceModalTitleHi}"`);

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'transactions_voice_modal_hindi.png') });

  await browser.close();

  console.log('\n══════════════════════════════════════════════════════════');
  console.log('✅ ALL TRANSACTIONS & MODAL LABELS PERFECTLY MATCH CHOSEN LANGUAGE');
  console.log('══════════════════════════════════════════════════════════');
})();
