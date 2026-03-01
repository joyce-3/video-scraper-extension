// popup.js
document.addEventListener('DOMContentLoaded', () => {
    const extractBtn = document.getElementById('extract-btn');
    const scrollBtn = document.getElementById('scroll-comments-btn');
    const statusDiv = document.getElementById('status');
    const resultsDiv = document.getElementById('results');
    const videoTitle = document.getElementById('video-title');
    const viewCount = document.getElementById('view-count');
    const likeCount = document.getElementById('like-count');
    const commentCount = document.getElementById('comment-count');
    const commentList = document.getElementById('comment-list');
    const exportJsonBtn = document.getElementById('export-json');
    const exportCsvBtn = document.getElementById('export-csv');

    let currentData = null;

    extractBtn.addEventListener('click', async () => {
        statusDiv.textContent = 'Extracting data...';
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (!tab) return;

        try {
            chrome.tabs.sendMessage(tab.id, { action: 'extract_data' }, (response) => {
                if (chrome.runtime.lastError) {
                    statusDiv.textContent = 'Error: ' + chrome.runtime.lastError.message;
                    return;
                }

                if (response && response.success) {
                    currentData = response.data;
                    displayResults(response.data);
                    statusDiv.textContent = 'Data extracted successfully!';
                } else {
                    statusDiv.textContent = 'Extraction failed or not supported on this page.';
                }
            });
        } catch (err) {
            statusDiv.textContent = 'Error: ' + err.message;
        }
    });

    scrollBtn.addEventListener('click', async () => {
        statusDiv.textContent = 'Scrolling for comments...';
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        chrome.tabs.sendMessage(tab.id, { action: 'scroll_comments' });
    });

    function displayResults(data) {
        resultsDiv.classList.remove('hidden');
        videoTitle.textContent = data.title || 'No Title';
        viewCount.textContent = `Views: ${data.views || 'N/A'}`;
        likeCount.textContent = `Likes: ${data.likes || 'N/A'}`;
        commentCount.textContent = data.comments ? data.comments.length : 0;

        commentList.innerHTML = '';
        if (data.comments && data.comments.length > 0) {
            data.comments.forEach(comment => {
                const li = document.createElement('li');
                li.textContent = `${comment.user}: ${comment.text}`;
                commentList.appendChild(li);
            });
        } else {
            const li = document.createElement('li');
            li.textContent = 'No comments found yet.';
            commentList.appendChild(li);
        }
    }

    exportJsonBtn.addEventListener('click', () => {
        if (!currentData) return;
        const blob = new Blob([JSON.stringify(currentData, null, 2)], { type: 'application/json' });
        downloadBlob(blob, 'video_data.json');
    });

    exportCsvBtn.addEventListener('click', () => {
        if (!currentData || !currentData.comments) return;
        let csv = 'User,Comment\n';
        currentData.comments.forEach(c => {
            csv += `"${(c.user || '').replace(/"/g, '""')}","${(c.text || '').replace(/"/g, '""')}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        downloadBlob(blob, 'video_comments.csv');
    });

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
});
