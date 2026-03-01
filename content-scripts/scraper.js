// scraper.js
console.log('Video Scraper content script loaded.');

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extract_data') {
        const data = extractPageData();
        sendResponse({ success: true, data: data });
    } else if (request.action === 'scroll_comments') {
        smartScroll();
        sendResponse({ success: true, status: 'scrolling' });
    }
    return true; // Keep channel open for async response
});

function extractPageData() {
    const hostname = window.location.hostname;
    if (hostname.includes('bilibili.com')) {
        return extractBilibili();
    } else if (hostname.includes('youtube.com')) {
        return extractYouTube();
    }
    return { title: 'Not supported' };
}

function extractBilibili() {
    const title = document.querySelector('.video-title')?.innerText ||
        document.querySelector('.title-text')?.innerText;
    const views = document.querySelector('.view-count')?.innerText ||
        document.querySelector('.view')?.innerText;
    const likes = document.querySelector('.like-text')?.innerText ||
        document.querySelector('.like')?.innerText;

    // Comments
    const comments = [];
    const commentEls = document.querySelectorAll('.reply-item, .list-item');
    commentEls.forEach(el => {
        const user = el.querySelector('.user-name, .name')?.innerText;
        const text = el.querySelector('.reply-content, .text')?.innerText;
        if (user && text) {
            comments.push({ user, text });
        }
    });

    return { title, views, likes, comments };
}

function extractYouTube() {
    const title = document.querySelector('h1.style-scope.ytd-watch-metadata')?.innerText;
    const views = document.querySelector('#info-container #info span')?.innerText; // Simple selector
    const likes = document.querySelector('#top-level-buttons-computed .yt-core-attributed-string')?.innerText;

    const comments = [];
    const commentEls = document.querySelectorAll('#content-text');
    commentEls.forEach(el => {
        // YT comments are nested, user is in a different element
        const commentContainer = el.closest('#comment');
        const user = commentContainer?.querySelector('#author-text')?.innerText.trim();
        const text = el.innerText;
        if (text) {
            comments.push({ user: user || 'Anonymous', text });
        }
    });

    return { title, views, likes, comments };
}

function smartScroll() {
    window.scrollBy({ top: 800, behavior: 'smooth' });
}
