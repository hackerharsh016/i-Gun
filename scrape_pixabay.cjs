const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  try {
    console.log('Navigating to Pixabay search...');
    await page.goto('https://pixabay.com/sound-effects/search/gun%20fair/', { waitUntil: 'networkidle' });
    
    console.log('Finding audio files...');
    // Pixabay sound effects pages usually have <audio> tags or download buttons with href ending in .mp3
    // We want to intercept network requests to grab the mp3 url
    
    // Let's just find any mp3 in the page content
    const content = await page.content();
    const mp3Match = content.match(/https:\/\/cdn\.pixabay\.com\/download\/audio\/[^"']*\.mp3[^"']*/g);
    
    if (mp3Match && mp3Match.length > 0) {
      const audioUrl = mp3Match[0].replace(/&amp;/g, '&');
      console.log('Found Audio URL: ', audioUrl);
      
      const response = await page.request.get(audioUrl);
      const buffer = await response.body();
      fs.writeFileSync('public/ak47.mp3', buffer);
      console.log('Successfully downloaded Gun Fair from Pixabay to public/ak47.mp3');
    } else {
      console.log('Could not find mp3 link in page content. Trying to click play...');
      // Click the first play button
      const playButton = await page.locator('button[aria-label="Play"]').first();
      if (playButton) {
        await playButton.click();
        await page.waitForTimeout(2000);
        
        // Check network requests again by grabbing page content
        const newContent = await page.content();
        const newMatch = newContent.match(/https:\/\/cdn\.pixabay\.com\/audio\/[^"']*\.mp3[^"']*/g);
        if (newMatch && newMatch.length > 0) {
           const finalUrl = newMatch[0];
           console.log('Found Audio URL after play: ', finalUrl);
           const res = await page.request.get(finalUrl);
           const buf = await res.body();
           fs.writeFileSync('public/ak47.mp3', buf);
           console.log('Successfully downloaded to public/ak47.mp3');
        } else {
           console.log('Still no mp3 found.');
        }
      }
    }
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await browser.close();
  }
})();
