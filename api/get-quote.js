// api/get-quote.js

// 최근 사용한 명언 ID 저장 (중복 방지)
let recentQuotes = [];
const MAX_RECENT = 30;

export default async function handler(req, res) {
  // CORS 설정
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false,
      error: 'Method not allowed' 
    });
  }

  try {
    console.log('🔍 Fetching Korean quote from APIs...');

    let quote = null;
    let attempts = 0;
    const maxAttempts = 5;

    // 중복되지 않은 명언을 찾을 때까지 시도
    while (!quote && attempts < maxAttempts) {
      attempts++;
      console.log(`  📚 Attempt ${attempts}/${maxAttempts}`);

      // 방법 1: Korean Advice API 시도 (우선순위 1)
      try {
        console.log('  🇰🇷 Trying Korean Advice API...');
        const response = await fetch('https://korean-advice-open-api.vercel.app/api/advice');

        if (response.ok) {
          const data = await response.json();
          console.log('  📖 Received:', data);
          
          const quoteId = `advice_${data.message.substring(0, 30)}`;
          
          // 중복 체크
          if (!isRecentQuote(quoteId)) {
            quote = {
              text: data.message,
              author: data.author,
              authorProfile: data.authorProfile || undefined
            };
            addToRecentQuotes(quoteId);
            console.log('  ✅ Success with Korean Advice API');
            
            return res.status(200).json({
              success: true,
              quote: quote,
              source: 'Korean Advice API'
            });
          } else {
            console.log('  ⚠️ Duplicate quote, trying again...');
          }
        }
      } catch (error) {
        console.log('  ❌ Korean Advice API failed:', error.message);
      }

      // 방법 2: Happiness API 시도 (우선순위 2)
      try {
        console.log('  😊 Trying Happiness API...');
        const response = await fetch('https://api.sobabear.com/happiness/random-quote');
        
        if (response.ok) {
          const data = await response.json();
          console.log('  📖 Received:', data);
          
          if (data.statusCode === 200 && data.data) {
            const quoteId = `happiness_${data.data.content.substring(0, 30)}`;
            
            // 중복 체크
            if (!isRecentQuote(quoteId)) {
              quote = {
                text: data.data.content,
                author: data.data.author || '익명'
              };
              addToRecentQuotes(quoteId);
              console.log('  ✅ Success with Happiness API');
              
              return res.status(200).json({
                success: true,
                quote: quote,
                source: 'Happiness API'
              });
            } else {
              console.log('  ⚠️ Duplicate quote, trying again...');
            }
          }
        }
      } catch (error) {
        console.log('  ❌ Happiness API failed:', error.message);
      }

      // 잠시 대기 후 재시도 (API 호출 제한 방지)
      if (attempts < maxAttempts && !quote) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    // 모든 시도 실패 시
    if (!quote) {
      throw new Error('All APIs failed or returned only duplicate quotes');
    }

  } catch (error) {
    console.error('💥 Error in get-quote handler:', error);
    
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch quote'
    });
  }
}

// 중복 체크
function isRecentQuote(quoteId) {
  return recentQuotes.includes(quoteId);
}

// 최근 명언 목록에 추가
function addToRecentQuotes(quoteId) {
  recentQuotes.push(quoteId);
  
  // 최대 개수 초과 시 오래된 것 제거
  if (recentQuotes.length > MAX_RECENT) {
    recentQuotes.shift();
  }
  
  console.log(`  📝 Recent quotes count: ${recentQuotes.length}/${MAX_RECENT}`);
}