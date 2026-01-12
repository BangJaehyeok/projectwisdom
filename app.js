// 날짜 표시
function updateDate() {
    const today = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    const dateString = today.toLocaleDateString('ko-KR', options);
    document.getElementById('dateInfo').textContent = dateString;
}

// 명언 표시
function displayQuote(quote) {
    const quoteText = document.getElementById('quoteText');
    const quoteAuthor = document.getElementById('quoteAuthor');
    
    quoteText.style.animation = 'none';
    quoteAuthor.style.animation = 'none';
    
    setTimeout(() => {
        quoteText.textContent = `"${quote.text}"`;
        quoteAuthor.textContent = `- ${quote.author}`;
        quoteText.style.animation = '';
        quoteAuthor.style.animation = '';
    }, 10);
}

let isLoading = false;

// Gemini API에서 명언 가져오기 (검색 기능 포함)
async function fetchQuoteFromAPI() {
    try {
        console.log('📡 Sending request to /api/get-quote');
        
        const response = await fetch('/api/get-quote', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})  // 카테고리 제거
        });

        console.log('📥 Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Response error:', errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('📦 Response data:', data);
        
        if (data.success && data.quote) {
            return data.quote;
        } else {
            throw new Error(data.error || 'Failed to get quote');
        }
    } catch (error) {
        console.error('💥 API 호출 실패:', error);
        return null;
    }
}

// 백업 명언 (API 실패 시)
const backupQuotes = [
    { text: "시작이 반이다. 두려움을 극복하는 가장 좋은 방법은 행동하는 것이다.", author: "아리스토텔레스" },
    { text: "성공은 최종적인 것이 아니며, 실패는 치명적인 것이 아니다. 중요한 것은 계속하려는 용기이다.", author: "윈스턴 처칠" },
    { text: "배움에는 끝이 없다. 어제의 나보다 나은 오늘의 내가 되는 것, 그것이 진정한 성장이다.", author: "공자" },
    { text: "평화는 외부에서 찾는 것이 아니라, 내면에서 길러내는 것이다.", author: "붓다" },
    { text: "용기란 두려움이 없는 것이 아니라, 두려움을 극복하는 것이다.", author: "넬슨 만델라" },
    { text: "지혜의 시작은 자기 자신을 아는 것이다.", author: "소크라테스" }
];

function getBackupQuote() {
    return backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
}

// 새로운 명언 가져오기
async function getNewQuote() {
    if (isLoading) return;
    
    isLoading = true;
    const quoteText = document.getElementById('quoteText');
    const quoteAuthor = document.getElementById('quoteAuthor');
    const newQuoteBtn = document.getElementById('newQuoteBtn');
    
    // 로딩 상태
    quoteText.textContent = '🔍 AI가 웹에서 명언을 검색하는 중...';
    quoteAuthor.textContent = '';
    newQuoteBtn.disabled = true;
    newQuoteBtn.style.opacity = '0.6';
    
    // API에서 명언 가져오기
    const apiQuote = await fetchQuoteFromAPI();
    
    if (apiQuote) {
        displayQuote(apiQuote);
        console.log('✅ 검색된 명언:', apiQuote);
    } else {
        // 실패 시 백업 명언
        const backupQuote = getBackupQuote();
        displayQuote(backupQuote);
        console.log('⚠️ 백업 명언 사용:', backupQuote);
    }
    
    // 로딩 해제
    isLoading = false;
    newQuoteBtn.disabled = false;
    newQuoteBtn.style.opacity = '1';
}

// 공유 기능
function shareQuote() {
    const quoteText = document.getElementById('quoteText').textContent;
    const quoteAuthor = document.getElementById('quoteAuthor').textContent;
    const shareText = `${quoteText}\n${quoteAuthor}\n\n오늘의 지혜 - Daily Wisdom`;
    
    if (navigator.share) {
        navigator.share({
            title: '오늘의 지혜',
            text: shareText
        }).catch(err => console.log('공유 취소:', err));
    } else {
        navigator.clipboard.writeText(shareText).then(() => {
            alert('명언이 클립보드에 복사되었습니다');
        });
    }
}

// 이벤트 리스너
document.getElementById('newQuoteBtn').addEventListener('click', getNewQuote);
document.getElementById('shareBtn').addEventListener('click', shareQuote);

// 초기화
updateDate();
getNewQuote();