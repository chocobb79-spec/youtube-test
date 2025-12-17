// DOM Elements
const urlInput = document.getElementById('youtube-url');
const extractBtn = document.getElementById('extract-btn');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const resultSection = document.getElementById('result-section');

// Thumbnail image elements
const thumbnailMax = document.getElementById('thumbnail-max');
const thumbnailHq = document.getElementById('thumbnail-hq');
const thumbnailMq = document.getElementById('thumbnail-mq');
const thumbnailSd = document.getElementById('thumbnail-sd');

// Current video ID
let currentVideoId = null;

/**
 * 유튜브 URL에서 비디오 ID를 추출합니다
 * @param {string} url - 유튜브 URL
 * @returns {string|null} - 비디오 ID 또는 null
 */
function extractVideoId(url) {
    // 다양한 유튜브 URL 형식을 지원하는 정규식
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return match[1];
        }
    }
    
    return null;
}

/**
 * 비디오 ID로부터 썸네일 URL을 생성합니다
 * @param {string} videoId - 유튜브 비디오 ID
 * @param {string} quality - 화질 옵션
 * @returns {string} - 썸네일 URL
 */
function getThumbnailUrl(videoId, quality) {
    return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}

/**
 * 에러 메시지를 표시합니다
 * @param {string} message - 표시할 에러 메시지
 */
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    resultSection.classList.add('hidden');
}

/**
 * 에러 메시지를 숨깁니다
 */
function hideError() {
    errorMessage.classList.add('hidden');
}

/**
 * 썸네일을 표시합니다
 * @param {string} videoId - 유튜브 비디오 ID
 */
function displayThumbnails(videoId) {
    currentVideoId = videoId;
    
    // 각 화질별 썸네일 URL 설정
    thumbnailMax.src = getThumbnailUrl(videoId, 'maxresdefault');
    thumbnailHq.src = getThumbnailUrl(videoId, 'hqdefault');
    thumbnailMq.src = getThumbnailUrl(videoId, 'mqdefault');
    thumbnailSd.src = getThumbnailUrl(videoId, 'sddefault');
    
    // 최고화질 이미지 로드 실패 시 대체 이미지 사용
    thumbnailMax.onerror = function() {
        this.src = getThumbnailUrl(videoId, 'hqdefault');
    };
    
    // 결과 섹션 표시
    hideError();
    resultSection.classList.remove('hidden');
    
    // 결과 섹션으로 부드럽게 스크롤
    setTimeout(() => {
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

/**
 * 썸네일을 다운로드합니다
 * @param {string} quality - 화질 옵션
 */
async function downloadThumbnail(quality) {
    if (!currentVideoId) return;
    
    const thumbnailUrl = getThumbnailUrl(currentVideoId, quality);
    
    try {
        // 이미지를 fetch로 가져옵니다
        const response = await fetch(thumbnailUrl);
        const blob = await response.blob();
        
        // Blob URL 생성
        const blobUrl = URL.createObjectURL(blob);
        
        // 다운로드 링크 생성 및 클릭
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `youtube-thumbnail-${currentVideoId}-${quality}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Blob URL 해제
        setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
    } catch (error) {
        console.error('다운로드 중 오류 발생:', error);
        showError('썸네일 다운로드 중 오류가 발생했습니다.');
    }
}

/**
 * 썸네일 추출 처리
 */
function handleExtract() {
    const url = urlInput.value.trim();
    
    if (!url) {
        showError('유튜브 URL을 입력해주세요.');
        return;
    }
    
    const videoId = extractVideoId(url);
    
    if (!videoId) {
        showError('올바른 유튜브 URL을 입력해주세요. 예: https://www.youtube.com/watch?v=dQw4w9WgXcQ');
        return;
    }
    
    displayThumbnails(videoId);
}

// Event Listeners
extractBtn.addEventListener('click', handleExtract);

urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleExtract();
    }
});

// 모든 다운로드 버튼에 이벤트 리스너 추가
document.querySelectorAll('.download-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const quality = e.currentTarget.dataset.quality;
        downloadThumbnail(quality);
    });
});

// URL 입력 시 에러 메시지 숨기기
urlInput.addEventListener('input', () => {
    if (errorMessage.classList.contains('hidden') === false) {
        hideError();
    }
});
