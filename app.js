// Global data storage
let srData = {};
let currentRoutesCount = 6;

// Elements
const regionSelect = document.getElementById('region-select');
const srGroup = document.getElementById('sr-group');
const srSelect = document.getElementById('sr-select');
const dbGroup = document.getElementById('db-group');
const dbLabel = document.getElementById('db-label');
const dbInput = document.getElementById('db-input');
const dbHint = document.getElementById('db-hint');
const routesGroup = document.getElementById('routes-group');
const routeInputsContainer = document.getElementById('route-inputs-container');
const addRouteBtn = document.getElementById('add-route-btn');
const submitGroup = document.getElementById('submit-group');
const routeForm = document.getElementById('route-form');
const submitBtn = document.getElementById('submit-btn');

// Settings Elements
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const closeSettings = document.getElementById('close-settings');
const apiUrlInput = document.getElementById('api-url-input');
const saveSettingsBtn = document.getElementById('save-settings-btn');

// Toast Element
const toast = document.getElementById('toast');

// Load settings from localStorage or fallback to default Google Apps Script Web App URL
let apiUrl = localStorage.getItem('sheet_api_url') || 'https://script.google.com/macros/s/AKfycbzu6PKpb-72luQjJNIIufwRIGxHqmhZWMDxOb-C9nD0GHWnc7u3vX04HTP2ygPK8Ixq/exec';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadSrData();
    initializeRoutes();
    setupSettings();
});

// Load the parsed JSON data
async function loadSrData() {
    try {
        const response = await fetch('sr_data.json');
        if (!response.ok) {
            throw new Error('Data load failed');
        }
        srData = await response.json();
        populateRegions();
    } catch (error) {
        console.error('Error loading SR data:', error);
        showToast('দুঃখিত! ডেটা লোড করতে সমস্যা হয়েছে। দয়া করে পেজটি রিফ্রেশ করুন।', 'error');
    }
}

// Populate regions in dropdown
function populateRegions() {
    // Clear existing options except first
    regionSelect.innerHTML = '<option value="" disabled selected>রিজিয়ন সিলেক্ট করুন...</option>';
    
    Object.keys(srData).forEach(region => {
        const option = document.createElement('option');
        option.value = region;
        option.textContent = region;
        regionSelect.appendChild(option);
    });
}

// Handle Region Selection Change
regionSelect.addEventListener('change', (e) => {
    const selectedRegion = e.target.value;
    
    // Clear and show SR dropdown
    srSelect.innerHTML = '<option value="" disabled selected>আপনার নাম সিলেক্ট করুন...</option>';
    
    if (srData[selectedRegion]) {
        srData[selectedRegion].forEach(item => {
            const option = document.createElement('option');
            option.value = item.sr_name;
            option.textContent = item.sr_name;
            srSelect.appendChild(option);
        });
        
        srGroup.style.display = 'block';
        srGroup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    
    // Hide subsequent steps
    dbGroup.style.display = 'none';
    routesGroup.style.display = 'none';
    submitGroup.style.display = 'none';
});

// Handle SR Selection Change
srSelect.addEventListener('change', (e) => {
    const selectedRegion = regionSelect.value;
    const selectedSR = e.target.value;
    
    const srList = srData[selectedRegion] || [];
    const matchedSR = srList.find(item => item.sr_name === selectedSR);
    
    dbGroup.style.display = 'block';
    routesGroup.style.display = 'block';
    submitGroup.style.display = 'block';
    
    if (matchedSR && matchedSR.db_name) {
        // DB found in Excel
        dbInput.value = matchedSR.db_name;
        dbInput.disabled = true;
        dbLabel.innerHTML = `<span class="step-num">৩</span> আপনার ডিলারের (DB) নাম`;
        dbHint.textContent = 'তথ্যটি ডেটাবেজ থেকে স্বয়ংক্রিয়ভাবে নেওয়া হয়েছে।';
        dbHint.style.color = 'var(--text-hint)';
    } else {
        // DB not found, ask user to fill
        dbInput.value = '';
        dbInput.disabled = false;
        dbInput.placeholder = 'আপনার ডিলার (DB) এর নামটি এখানে লিখুন...';
        dbLabel.innerHTML = `<span class="step-num">৩</span> আপনার ডিলার নাম (খুঁজে পাওয়া যায়নি, লিখুন) <span class="required">*</span>`;
        dbHint.textContent = 'আপনার ডিলারের সঠিক নামটি এখানে লিখুন।';
        dbHint.style.color = 'var(--error-color)';
    }
    
    submitGroup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// Initialize 6 route input boxes
function initializeRoutes() {
    routeInputsContainer.innerHTML = '';
    currentRoutesCount = 6;
    
    for (let i = 1; i <= 6; i++) {
        createRouteInput(i, false);
    }
}

// Helper to create route input box
function createRouteInput(index, isRemovable = false) {
    const routeItem = document.createElement('div');
    routeItem.className = 'route-item animate-fade-in';
    routeItem.id = `route-item-${index}`;
    
    let html = `
        <span class="route-number">${index}</span>
        <div class="input-wrapper">
            <input type="text" class="route-field" placeholder="রুট বা এরিয়ার নাম লিখুন..." required>
        </div>
    `;
    
    if (isRemovable) {
        html += `
            <button type="button" class="remove-route-btn" onclick="removeRoute(${index})">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
    }
    
    routeItem.innerHTML = html;
    routeInputsContainer.appendChild(routeItem);
}

// Add new route box
addRouteBtn.addEventListener('click', () => {
    currentRoutesCount++;
    createRouteInput(currentRoutesCount, true);
});

// Global function to remove dynamic route boxes
window.removeRoute = function(index) {
    const element = document.getElementById(`route-item-${index}`);
    if (element) {
        element.remove();
        reorderRouteNumbers();
    }
};

// Re-adjust numbers after deletion
function reorderRouteNumbers() {
    const items = routeInputsContainer.querySelectorAll('.route-item');
    currentRoutesCount = items.length;
    
    items.forEach((item, index) => {
        const newIndex = index + 1;
        item.id = `route-item-${newIndex}`;
        
        const numSpan = item.querySelector('.route-number');
        if (numSpan) numSpan.textContent = newIndex;
        
        const removeBtn = item.querySelector('.remove-route-btn');
        if (removeBtn) {
            removeBtn.setAttribute('onclick', `removeRoute(${newIndex})`);
        }
    });
}

// Settings modal trigger
function setupSettings() {
    apiUrlInput.value = apiUrl;
    
    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('active');
    });
    
    closeSettings.addEventListener('click', () => {
        settingsModal.classList.remove('active');
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('active');
        }
    });
    
    saveSettingsBtn.addEventListener('click', () => {
        apiUrl = apiUrlInput.value.trim();
        localStorage.setItem('sheet_api_url', apiUrl);
        settingsModal.classList.remove('active');
        showToast('কনফিগারেশন সফলভাবে সংরক্ষিত হয়েছে!', 'success');
    });
}

// Show Toast Notification
function showToast(message, type = 'success') {
    toast.className = `toast show ${type}`;
    
    let iconHTML = '';
    if (type === 'success') {
        iconHTML = '<i class="fa-solid fa-circle-check"></i>';
    } else if (type === 'error') {
        iconHTML = '<i class="fa-solid fa-circle-exclamation"></i>';
    }
    
    toast.querySelector('.toast-icon').innerHTML = iconHTML;
    toast.querySelector('.toast-message').textContent = message;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Form Submission
routeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!apiUrl) {
        showToast('অনুগ্রহ করে আগে সেটিংস (গিয়ার আইকন) থেকে API URL সেট করুন!', 'error');
        settingsModal.classList.add('active');
        return;
    }
    
    // Gather route values
    const routeInputs = document.querySelectorAll('.route-field');
    const routes = [];
    routeInputs.forEach(input => {
        const val = input.value.trim();
        if (val) routes.push(val);
    });
    
    if (routes.length < 1) {
        showToast('অনুগ্রহ করে কমপক্ষে ১টি রুটের নাম লিখুন!', 'error');
        return;
    }
    
    // Prepare payload
    const payload = {
        region: regionSelect.value,
        sr_name: srSelect.value,
        db_name: dbInput.value.trim(),
        routes: routes
    };
    
    // Disable submit button & show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner spinner"></i> প্রসেস হচ্ছে...';
    
    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            mode: 'no-cors', // Standard way to bypass CORS on simple Google Apps Script redirects
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        // Since we are using 'no-cors', the response status won't be accessible directly (opaque response).
        // But if it doesn't throw, it generally succeeded.
        showToast('রুট প্ল্যান সফলভাবে সাবমিট করা হয়েছে!', 'success');
        
        // Reset form to initial state
        routeForm.reset();
        srGroup.style.display = 'none';
        dbGroup.style.display = 'none';
        routesGroup.style.display = 'none';
        submitGroup.style.display = 'none';
        initializeRoutes();
        
    } catch (error) {
        console.error('Submission error:', error);
        showToast('সাবমিট করতে সমস্যা হয়েছে! দয়া করে ইন্টারনেট কানেকশন বা API URL চেক করুন।', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="btn-text">ডাটা জমা দিন</span> <i class="fa-solid fa-paper-plane"></i>';
    }
});
