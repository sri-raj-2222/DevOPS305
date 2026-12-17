const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\hp\\.gemini\\antigravity\\brain\\8239ae92-bb5d-4561-9edd-eec03cc6488b';
const VIDEO_DIR = path.join(ARTIFACTS_DIR, 'recordings');
const BASE_URL = 'http://localhost:5178';

if (!fs.existsSync(VIDEO_DIR)) {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
}

(async () => {
  console.log('══════════════════════════════════════════════════════════');
  console.log('RECORDING COMPREHENSIVE BROWSER VOICE & TTS DEMO VIDEO');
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
    viewport: { width: 1280, height: 800 },
    permissions: ['microphone'],
    recordVideo: {
      dir: VIDEO_DIR,
      size: { width: 1280, height: 800 },
    },
  });

  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // 1. Dashboard & Header Audio
  console.log('1. Loading Dashboard with Lakshmi financial summary & TTS Greeting...');
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 2. Open Voice Transaction Modal
  console.log('2. Opening Voice Transaction Modal...');
  await page.locator('[data-testid="voice-modal-btn"]').first().click();
  await page.waitForTimeout(800);

  // 3. Test Phrase 1: English
  console.log('3. Entering English spoken phrase...');
  await page.locator('button:has-text("English:")').click();
  await page.waitForTimeout(600);

  // Edit transcript live to demonstrate editability
  await page.locator('textarea').fill('Today I earned two thousand five hundred rupees from milk and spent eight hundred rupees on cattle feed.');
  await page.waitForTimeout(800);

  console.log('4. Extracting English transactions...');
  await page.locator('button:has-text("Extract & Preview"), button:has-text("లావాదేవీలను సంగ్రహించండి")').click();
  await page.waitForTimeout(1200);

  console.log('5. Confirming & Saving to ledger...');
  await page.locator('button:has-text("Confirm & Save"), button:has-text("నిర్ధారించి సేవ్ చేయండి")').click();
  await page.waitForTimeout(1800);

  // 6. Test Phrase 2: Telugu
  console.log('6. Testing Telugu spoken phrase in Voice Modal...');
  await page.locator('[data-testid="voice-modal-btn"]').first().click();
  await page.waitForTimeout(600);
  await page.locator('button:has-text("Telugu (తెలుగు):")').click();
  await page.waitForTimeout(800);
  await page.locator('button:has-text("Extract & Preview"), button:has-text("లావాదేవీలను సంగ్రహించండి")').click();
  await page.waitForTimeout(1000);
  await page.locator('button:has-text("Confirm & Save"), button:has-text("నిర్ధారించి సేవ్ చేయండి")').click();
  await page.waitForTimeout(1800);

  // 7. Test Phrase 3: Hindi
  console.log('7. Testing Hindi spoken phrase in Voice Modal...');
  await page.locator('[data-testid="voice-modal-btn"]').first().click();
  await page.waitForTimeout(600);
  await page.locator('button:has-text("Hindi (हिंदी):")').click();
  await page.waitForTimeout(800);
  await page.locator('button:has-text("Extract & Preview"), button:has-text("లావాదేవీలను సంగ్రహించండి")').click();
  await page.waitForTimeout(1000);
  await page.locator('button:has-text("Confirm & Save"), button:has-text("నిర్ధారించి సేవ్ చేయండి")').click();
  await page.waitForTimeout(1800);

  // 8. Manual Type-Instead Fallback Mode
  console.log('8. Demonstrating Permanent Manual "Type Instead" Fallback...');
  await page.locator('[data-testid="voice-modal-btn"]').first().click();
  await page.waitForTimeout(600);
  await page.locator('button:has-text("Type Instead"), button:has-text("టైప్ చేయండి")').click();
  await page.waitForTimeout(1000);
  await page.locator('input[placeholder="e.g. 2500"]').fill('3000');
  await page.locator('input[placeholder*="Milk sales"]').fill('Evening milk collection at local dairy center');
  await page.waitForTimeout(800);
  await page.locator('button[aria-label="Close"]').click();
  await page.waitForTimeout(800);

  // 9. AI Advisor Voice & TTS
  console.log('9. Navigating to AI Advisor (/advisor)...');
  await page.goto(`${BASE_URL}/advisor`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Test asking question
  await page.locator('input[type="text"]').last().fill('Can I afford a ₹5,000 monthly EMI?');
  await page.waitForTimeout(500);
  await page.locator('button[aria-label="Send message"]').click();
  await page.waitForTimeout(2000);

  // 10. Schemes with TTS
  console.log('10. Navigating to Schemes (/schemes)...');
  await page.goto(`${BASE_URL}/schemes`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  // Close context to finish saving video file
  await context.close();
  await browser.close();

  // Find saved video file
  const videoFiles = fs.readdirSync(VIDEO_DIR).filter(f => f.endsWith('.webm'));
  if (videoFiles.length > 0) {
    const latestVideo = path.join(VIDEO_DIR, videoFiles[videoFiles.length - 1]);
    const finalVideoPath = path.join(ARTIFACTS_DIR, 'voice_recognition_demo.webm');
    fs.copyFileSync(latestVideo, finalVideoPath);
    console.log(`\n🎥 Browser Video Recording saved successfully to:\n   ${finalVideoPath}`);
  }

  if (consoleErrors.length > 0) {
    console.log('\n⚠️ Console Errors:', consoleErrors);
  } else {
    console.log('\n✅ ZERO CONSOLE ERRORS ENCOUNTERED!');
  }

  console.log('\nALL DEMO STEPS COMPLETED & RECORDED SUCCESSFULLY!');
})();
