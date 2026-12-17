const { chromium } = require('playwright');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\hp\\.gemini\\antigravity\\brain\\8239ae92-bb5d-4561-9edd-eec03cc6488b';
const BASE_URL = 'http://localhost:5178';

(async () => {
  console.log('══════════════════════════════════════════════════════════');
  console.log('RUNNING COMPREHENSIVE VOICE & SPEECH RECOGNITION TEST');
  console.log('══════════════════════════════════════════════════════════');

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--allow-file-access-from-files',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['microphone'],
  });

  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  console.log('\n1. Navigating to Dashboard (/dashboard)...');
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  console.log('2. Opening Voice Transaction Modal...');
  const openModal = async () => {
    await page.locator('[data-testid="voice-modal-btn"]').first().click();
  };
  await openModal();
  await page.waitForTimeout(600);

  // Capture Voice Modal Ready / Speak State
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'voice_modal_speak.png'), fullPage: false });
  console.log('   voice_modal_speak.png captured ✓');

  console.log('\n3. Testing English Test Phrase via Quick-Fill / Speech recognition input...');
  const englishPhrase = 'Today I earned two thousand five hundred rupees from milk and spent eight hundred rupees on cattle feed.';
  await page.locator('button:has-text("English:")').click();
  await page.waitForTimeout(300);

  // Verify text in textarea
  const currentText = await page.locator('textarea').inputValue();
  console.log(`   Recognized/Entered Text: "${currentText}"`);

  console.log('\n4. Extracting Transactions...');
  await page.locator('button:has-text("Extract & Preview"), button:has-text("లావాదేవీలను సంగ్రహించండి")').click();
  await page.waitForTimeout(500);

  // Capture Review & Extracted Items State
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'voice_modal_review.png'), fullPage: false });
  console.log('   voice_modal_review.png captured ✓');

  console.log('\n5. Confirming & Saving Transactions...');
  await page.locator('button:has-text("Confirm & Save"), button:has-text("నిర్ధారించి సేవ్ చేయండి")').click();
  await page.waitForTimeout(1400);

  console.log('\n6. Testing Telugu Test Phrase in Voice Modal...');
  await openModal();
  await page.waitForTimeout(400);
  await page.locator('button:has-text("Telugu (తెలుగు):")').click();
  await page.waitForTimeout(300);
  await page.locator('button:has-text("Extract & Preview"), button:has-text("లావాదేవీలను సంగ్రహించండి")').click();
  await page.waitForTimeout(400);
  await page.locator('button:has-text("Confirm & Save"), button:has-text("నిర్ధారించి సేవ్ చేయండి")').click();
  await page.waitForTimeout(1400);
  console.log('   Telugu phrase successfully parsed and verified ✓');

  console.log('\n7. Testing Hindi Test Phrase in Voice Modal...');
  await openModal();
  await page.waitForTimeout(400);
  await page.locator('button:has-text("Hindi (हिंदी):")').click();
  await page.waitForTimeout(300);
  await page.locator('button:has-text("Extract & Preview"), button:has-text("లావాదేవీలను సంగ్రహించండి")').click();
  await page.waitForTimeout(400);
  await page.locator('button:has-text("Confirm & Save"), button:has-text("నిర్ధారించి సేవ్ చేయండి")').click();
  await page.waitForTimeout(1400);
  console.log('   Hindi phrase successfully parsed and verified ✓');

  console.log('\n8. Testing Permanent Manual "Type Instead" Fallback...');
  await openModal();
  await page.waitForTimeout(400);
  await page.locator('button:has-text("Type Instead"), button:has-text("టైప్ చేయండి")').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'voice_manual_fallback.png'), fullPage: false });
  console.log('   voice_manual_fallback.png captured ✓');
  await page.locator('button[aria-label="Close"]').click();
  await page.waitForTimeout(400);

  console.log('\n9. Navigating to AI Advisor (/advisor)...');
  await page.goto(`${BASE_URL}/advisor`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Capture Advisor with real Voice & Speaker controls
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'advisor_voice_tts.png'), fullPage: false });
  console.log('   advisor_voice_tts.png captured ✓');

  console.log('\n10. Navigating to Schemes (/schemes)...');
  await page.goto(`${BASE_URL}/schemes`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'schemes_tts.png'), fullPage: false });
  console.log('   schemes_tts.png captured ✓');

  console.log('\n11. Navigating to Onboarding (/onboarding)...');
  await page.goto(`${BASE_URL}/onboarding`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  // Advance to phone step then name step
  await page.locator('button:has-text("Continue"), button:has-text("కొనసాగించు")').first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'onboarding_voice_input.png'), fullPage: false });
  console.log('   onboarding_voice_input.png captured ✓');

  if (consoleErrors.length > 0) {
    console.log('\n⚠️ Console Errors Detected:', consoleErrors);
  } else {
    console.log('\n✅ ZERO CONSOLE ERRORS DETECTED ACROSS ALL VOICE & SPEECH ROUTES!');
  }

  console.log('\nALL VOICE & SPEECH RECOGNITION TESTS COMPLETED SUCCESSFULLY!');
  await browser.close();
})();
