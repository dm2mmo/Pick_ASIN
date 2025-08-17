// background.js - UPDATED for better communication

// Lắng nghe tin nhắn từ content.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "addAsin") {
        const asin = request.asin;
        console.log("Received ASIN in background:", asin);

        chrome.storage.local.get({ asins: [] }, (result) => {
            let asins = result.asins;
            let status = '';

            if (!asins.includes(asin)) {
                asins.push(asin);
                console.log("ASINs updated:", asins);
                chrome.storage.local.set({ asins: asins }, () => {
                    if (chrome.runtime.lastError) {
                        console.error("Error setting ASINs:", chrome.runtime.lastError);
                        status = 'Error saving ASIN';
                    } else {
                        console.log("ASIN saved to storage:", asin);
                        status = 'ASIN added';
                    }
                    sendResponse({ status: status }); // Send response back to content.js
                });
            } else {
                console.log("ASIN already exists:", asin);
                status = 'ASIN already exists';
                sendResponse({ status: status }); // Send response back to content.js
            }
        });
        return true; // Indicates that sendResponse will be called asynchronously
    } else if (request.action === "getASINs") {
        // Handle request from content.js to get the current list of ASINs
        chrome.storage.local.get({ asins: [] }, (result) => {
            sendResponse({ asins: result.asins });
        });
        return true; // Indicates that sendResponse will be called asynchronously
    }
});