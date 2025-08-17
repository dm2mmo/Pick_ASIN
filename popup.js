// popup.js - UPDATED to simply navigate to Amazon

document.addEventListener('DOMContentLoaded', () => {
    const openFullListBtn = document.getElementById('openFullListBtn');

    openFullListBtn.addEventListener('click', () => {
        // Open a new tab or update current tab to an Amazon search page
        // You might want to customize this URL
        chrome.tabs.create({ url: "https://www.amazon.com/s?k=example" }); 
        // Or if you want to update the current tab:
        // chrome.tabs.update({ url: "https://www.amazon.com/s?k=example" });
    });
});