// content.js - FINAL VERSION with ON-PAGE UI, DELETE, SEARCH, and ASIN COUNT
// Global variables for UI elements
let asinDisplayContainer = null;
let asinListElement = null; // UL element for ASINs
let searchInputElement = null; // NEW: Search input element
let asinCountElement = null; // NEW: Element to display ASIN count
let currentSearchTerm = ''; // NEW: Stores the current search term to re-apply highlighting

function createAsinDisplayUI() {
    // Check if the container already exists
    if (document.getElementById('amazon-asin-picker-container')) {
        asinDisplayContainer = document.getElementById('amazon-asin-picker-container');
        asinListElement = document.getElementById('amazon-asin-picker-list');
        searchInputElement = document.getElementById('amazon-asin-picker-search'); // Get existing search element
        return;
    }

    asinDisplayContainer = document.createElement('div');
    asinDisplayContainer.id = 'amazon-asin-picker-container';
    asinDisplayContainer.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 250px;
        max-height: 400px; /* Limit height */
        overflow-y: auto; /* Scroll if content overflows */
        background-color: #fff;
        border: 1px solid #ddd;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 99999; /* Ensure it's on top of most page elements */
        font-family: Arial, sans-serif;
        font-size: 14px;
        color: #333;
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 10px;
    `;

    // Title
    const title = document.createElement('h4');
    title.textContent = 'Collected ASINs';
    title.style.cssText = `
        margin: 0;
        padding-bottom: 5px;
        border-bottom: 1px solid #eee;
        color: #333;
    `;
    asinDisplayContainer.appendChild(title);

    // NEW: ASIN Count Display
    asinCountElement = document.createElement('div');
    asinCountElement.id = 'amazon-asin-picker-count';
    asinCountElement.style.cssText = `
        font-weight: bold;
        text-align: right;
        font-size: 13px;
        color: #007bff;
        margin-top: -5px;
        margin-bottom: 5px;
    `;
    asinDisplayContainer.appendChild(asinCountElement);


    // NEW: Search Input Field
    searchInputElement = document.createElement('input');
    searchInputElement.id = 'amazon-asin-picker-search';
    searchInputElement.type = 'text';
    searchInputElement.placeholder = 'Search ASIN...';
    searchInputElement.style.cssText = `
        width: 100%; /* Take full width of parent */
        padding: 8px 10px;
        margin-bottom: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 13px;
        box-sizing: border-box; /* Include padding and border in element's total width and height */
    `;
    // Add event listener for input changes to trigger search
    searchInputElement.oninput = (event) => {
        currentSearchTerm = event.target.value.trim().toUpperCase(); // Store uppercase for case-insensitive search
        applySearchHighlight(currentSearchTerm);
    };
    asinDisplayContainer.appendChild(searchInputElement); // Add search input before the ASIN list

    // ASIN List (UL)
    asinListElement = document.createElement('ul');
    asinListElement.id = 'amazon-asin-picker-list';
    asinListElement.style.cssText = `
        list-style: none;
        padding: 0;
        margin: 0;
        flex-grow: 1; /* Allow list to take available space */
    `;
    asinDisplayContainer.appendChild(asinListElement);

    // Control buttons
    const controlsDiv = document.createElement('div');
    controlsDiv.style.cssText = `
        display: flex;
        justify-content: space-between;
        margin-top: 5px;
        gap: 5px;
    `;

    const copyBtn = document.createElement('button');
    copyBtn.id = 'amazon-asin-picker-copy-btn';
    copyBtn.textContent = 'Copy All';
    copyBtn.style.cssText = `
        padding: 6px 10px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        background-color: #4CAF50; /* Green */
        color: white;
        font-weight: bold;
        flex-grow: 1;
    `;
    copyBtn.onclick = () => copyAllAsins();
    controlsDiv.appendChild(copyBtn);

    const clearBtn = document.createElement('button');
    clearBtn.id = 'amazon-asin-picker-clear-btn';
    clearBtn.textContent = 'Clear All';
    clearBtn.style.cssText = `
        padding: 6px 10px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        background-color: #f44336; /* Red */
        color: white;
        font-weight: bold;
        flex-grow: 1;
    `;
    clearBtn.onclick = () => clearAllAsins();
    controlsDiv.appendChild(clearBtn);

    asinDisplayContainer.appendChild(controlsDiv);

    document.body.appendChild(asinDisplayContainer);
}

// NEW Function: Apply search highlighting to the displayed ASINs
function applySearchHighlight(searchTerm) {
    const allAsinLis = asinListElement.querySelectorAll('li');
    let firstMatchFound = false;

    allAsinLis.forEach(li => {
        const asinTextSpan = li.querySelector('span'); // The ASIN text is now in a span
        if (asinTextSpan) {
            const asinValue = asinTextSpan.textContent.toUpperCase(); // Convert to uppercase for case-insensitive comparison

            if (searchTerm && asinValue.includes(searchTerm)) {
                // Apply highlight styles
                li.style.backgroundColor = '#fffacd'; // Light yellow
                li.style.border = '1px solid #ffeb3b'; // Yellow border
                li.style.fontWeight = 'bold'; // Make text bold for visibility
                
                if (!firstMatchFound) {
                    // Scroll to the first found ASIN
                    li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    firstMatchFound = true;
                }
            } else {
                // Reset styles if no match or search term is empty
                li.style.backgroundColor = '';
                li.style.border = ''; // Clear any applied border
                li.style.borderBottom = '1px dashed #eee'; // Restore original bottom border
                li.style.fontWeight = 'normal'; // Reset font weight
            }
        }
    });

    // If search term is empty, ensure scroll goes to bottom to show latest ASIN
    if (!searchTerm && asinListElement.scrollHeight > asinListElement.clientHeight) {
        asinListElement.scrollTop = asinListElement.scrollHeight;
    }
}

// Function to update the displayed ASIN list
function updateAsinDisplay(asins) {
    if (!asinListElement) return; // Ensure element exists

    // NEW: Update ASIN count
    if (asinCountElement) {
        asinCountElement.textContent = `Tổng số: ${asins.length}`;
    }

    asinListElement.innerHTML = ''; // Clear existing list
    if (asins.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No ASINs collected yet.';
        li.style.padding = '5px';
        li.style.color = '#777';
        li.style.textAlign = 'center';
        asinListElement.appendChild(li);
    } else {
        asins.forEach(asin => {
            const li = document.createElement('li');
            li.style.cssText = `
                display: flex; /* Use flexbox for alignment */
                justify-content: space-between; /* Space between ASIN and button */
                align-items: center; /* Vertically align */
                padding: 5px;
                border-bottom: 1px dashed #eee;
                word-wrap: break-word;
                font-size: 0.9em;
                color: #555;
            `;

            const asinText = document.createElement('span');
            asinText.textContent = asin;
            asinText.style.flexGrow = '1'; // Allow text to take most space

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'x';
            deleteButton.dataset.asin = asin; // Store ASIN in a data attribute
            deleteButton.style.cssText = `
                background-color: transparent;
                border: none;
                color: #999;
                font-weight: bold;
                font-size: 1em;
                cursor: pointer;
                padding: 2px 5px;
                margin-left: 10px;
                line-height: 1; /* Adjust line height for better centering */
                opacity: 0.7;
            `;
            deleteButton.onmouseover = () => { deleteButton.style.color = '#f44336'; deleteButton.style.opacity = '1'; };
            deleteButton.onmouseout = () => { deleteButton.style.color = '#999'; deleteButton.style.opacity = '0.7'; };
            
            // Add click event listener to remove the ASIN
            deleteButton.onclick = (event) => {
                event.stopPropagation(); // Prevent the click from bubbling up to the document listener
                const asinToRemove = event.target.dataset.asin;
                removeAsin(asinToRemove);
            };

            li.appendChild(asinText);
            li.appendChild(deleteButton);
            asinListElement.appendChild(li);
        });
        
        // After updating the display, re-apply search highlighting if there's an active search term
        if (currentSearchTerm) {
            applySearchHighlight(currentSearchTerm);
        } else {
            // If no search term, scroll to bottom to show latest ASIN
            asinListElement.scrollTop = asinListElement.scrollHeight;
        }
    }
}

// Function to remove a specific ASIN
function removeAsin(asinToRemove) {
    chrome.storage.local.get({ asins: [] }, (result) => {
        let asins = result.asins;
        const normalizedAsinToRemove = asinToRemove.toUpperCase(); 

        const updatedAsins = asins.filter(asin => asin.toUpperCase() !== normalizedAsinToRemove);

        chrome.storage.local.set({ asins: updatedAsins }, () => {
            if (chrome.runtime.lastError) {
                console.error("Error removing ASIN:", chrome.runtime.lastError);
                showTemporaryMessage('Error removing ASIN.', true);
            } else {
                console.log(`ASIN "${asinToRemove}" removed.`);
                showTemporaryMessage(`ASIN "${asinToRemove}" removed.`);
                updateAsinDisplay(updatedAsins); // Update UI immediately
            }
        });
    });
}

// Copy ASINs to clipboard
function copyAllAsins() {
    chrome.storage.local.get({ asins: [] }, (result) => {
        const asins = result.asins;
        if (asins.length > 0) {
            const asinsText = asins.join('\n');
            navigator.clipboard.writeText(asinsText).then(() => {
                showTemporaryMessage('All ASINs copied to clipboard!');
            }).catch(err => {
                console.error('Failed to copy ASINs:', err);
                showTemporaryMessage('Error copying ASINs.');
            });
        } else {
            showTemporaryMessage('No ASINs to copy.');
        }
    });
}

// Clear all ASINs
function clearAllAsins() {
    if (confirm('Are you sure you want to clear all collected ASINs?')) {
        chrome.storage.local.set({ asins: [] }, () => {
            if (chrome.runtime.lastError) {
                console.error("Error clearing ASINs:", chrome.runtime.lastError);
                showTemporaryMessage('Error clearing ASINs.');
            } else {
                console.log("All ASINs cleared.");
                updateAsinDisplay([]); // Update UI immediately
                showTemporaryMessage('All ASINs cleared!');
            }
        });
    }
}

// Temporary message display (for notifications like "ASIN already exists")
let tempMessageDiv = null;
function showTemporaryMessage(message, isError = false) {
    if (!tempMessageDiv) {
        tempMessageDiv = document.createElement('div');
        tempMessageDiv.id = 'amazon-asin-picker-temp-message';
        tempMessageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #333;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            z-index: 100000;
            opacity: 0;
            transition: opacity 0.5s ease-in-out;
            font-family: Arial, sans-serif;
            font-size: 14px;
        `;
        document.body.appendChild(tempMessageDiv);
    }
    tempMessageDiv.textContent = message;
    tempMessageDiv.style.backgroundColor = isError ? '#f44336' : '#4CAF50'; // Red for error, green for success
    tempMessageDiv.style.opacity = 1;

    setTimeout(() => {
        tempMessageDiv.style.opacity = 0;
    }, 3000); // Message disappears after 3 seconds
}


// --- ASIN Extraction Logic (Same as last successful version) ---

function findAsinFromElement(element) {
    let asin = null;
    let currentElement = element;

    while (currentElement && currentElement !== document.body) {
        if (currentElement.dataset && currentElement.dataset.asin) {
            asin = currentElement.dataset.asin;
            break;
        }

        if (currentElement.dataset && currentElement.dataset.csaCItemId) {
            const csaItemId = currentElement.dataset.csaCItemId;
            const match = csaItemId.match(/amzn1\.asin\.1\.([A-Z0-9]{10})/);
            if (match && match[1]) {
                asin = match[1];
                break;
            }
        }
        
        currentElement = currentElement.parentElement;
    }

    if (!asin) {
        let linkElement = element.closest('a[href*="/dp/"]');
        if (linkElement) {
            const href = linkElement.href;
            const match = href.match(/\/dp\/([A-Z0-9]{10})/);
            if (match && match[1]) {
                asin = match[1];
            }
        }
    }
    
    return asin;
}


document.addEventListener('click', (event) => {
    const clickedElement = event.target;
    
    // Prevent clicks on our own UI elements from triggering ASIN collection
    if (clickedElement.closest('#amazon-asin-picker-container')) {
        return; 
    }

    const asin = findAsinFromElement(clickedElement);

    if (asin) {
        console.log("ASIN Clicked (content.js):", asin); 
        chrome.runtime.sendMessage({ action: "addAsin", asin: asin }, (response) => {
            if (chrome.runtime.lastError) {
                console.error("Error sending message to background:", chrome.runtime.lastError);
                showTemporaryMessage('Error collecting ASIN.', true);
            } else {
                console.log("ASIN sent to background (content.js):", response.status); 
                // Display message based on background response
                if (response.status === 'ASIN added') {
                    showTemporaryMessage(`ASIN "${asin}" added!`);
                    // Request updated list from background to update UI
                    chrome.runtime.sendMessage({ action: "getASINs" }, (res) => {
                        if (!chrome.runtime.lastError && res.asins) {
                            updateAsinDisplay(res.asins);
                        }
                    });
                } else if (response.status === 'ASIN already exists') {
                    showTemporaryMessage(`ASIN "${asin}" already in list.`);
                }
            }
        });
    }
}, true);

// Initialize UI and load existing ASINs when the page loads
createAsinDisplayUI();
chrome.storage.local.get({ asins: [] }, (result) => {
    updateAsinDisplay(result.asins);
});