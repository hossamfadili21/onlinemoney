// Configuration - Replace with your CPA API URL
const API_CONFIG = {
    // Your CPA network URL (CPAGrip, CPALead, etc.)
    endpoint: 'https://your-cpa-api.com/submit', // CHANGE THIS
    
    // Or use webhook (Discord, Slack, etc.)
    webhookUrl: 'https://discord.com/api/webhooks/...', // CHANGE THIS
    
    // For testing, use Formspree or similar service
    formspreeId: 'your-formspree-id' // CHANGE THIS
};

// Form handling
const form = document.getElementById('cpa-form');
const messageDiv = document.getElementById('form-message');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Collect form data
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        offer: document.getElementById('offer').value,
        timestamp: new Date().toISOString(),
        ip: await getIp() // Optional
    };
    
    // Simple validation
    if (!validateEmail(formData.email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    if (formData.phone.length < 10) {
        showMessage('Please enter a valid phone number', 'error');
        return;
    }
    
    // Disable button during submission
    const submitBtn = form.querySelector('.submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    try {
        // Option 1: Send to webhook (Discord, Slack, etc.)
        await sendToWebhook(formData);
        
        // Option 2: Send to CPA API
        // await sendToCPAAPI(formData);
        
        // Success
        showMessage('Registration successful! Check your email for access details.', 'success');
        form.reset();
        
        // Optional: Redirect to thank you page
        // setTimeout(() => {
        //     window.location.href = 'thankyou.html';
        // }, 2000);
        
    } catch (error) {
        console.error('Error:', error);
        showMessage('An error occurred. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Claim Offer Now >';
    }
});

// Send to webhook (Discord example)
async function sendToWebhook(data) {
    if (!API_CONFIG.webhookUrl || API_CONFIG.webhookUrl === 'https://discord.com/api/webhooks/...') {
        console.warn('Webhook not configured - Simulation mode');
        console.log('Lead data:', data);
        
        // Local storage for demo (replace with your CPA logic)
        saveToLocalStorage(data);
        return;
    }
    
    const response = await fetch(API_CONFIG.webhookUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            content: `**New CPA Lead**\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nOffer: ${data.offer}\nIP: ${data.ip || 'Not detected'}`
        })
    });
    
    if (!response.ok) throw new Error('Webhook error');
}

// Send to CPA API
async function sendToCPAAPI(data) {
    const response = await fetch(API_CONFIG.endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    
    if (!response.ok) throw new Error('API error');
    return response.json();
}

// Local storage for development (replace with your CPA logic)
function saveToLocalStorage(data) {
    let leads = JSON.parse(localStorage.getItem('cpa_leads') || '[]');
    leads.push(data);
    localStorage.setItem('cpa_leads', JSON.stringify(leads));
    
    console.log('Lead saved locally:', data);
}

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Show messages
function showMessage(msg, type) {
    messageDiv.textContent = msg;
    messageDiv.className = `form-message ${type}`;
    messageDiv.style.display = 'block';
    
    if (type === 'success') {
        messageDiv.style.backgroundColor = '#d4edda';
        messageDiv.style.color = '#155724';
        messageDiv.style.border = '1px solid #c3e6cb';
    } else {
        messageDiv.style.backgroundColor = '#f8d7da';
        messageDiv.style.color = '#721c24';
        messageDiv.style.border = '1px solid #f5c6cb';
    }
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Get IP address (optional via external API)
async function getIp() {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (error) {
        return 'Not found';
    }
}

// Analytics - Add your tracking (Google Analytics, etc.)
function initAnalytics() {
    // Google Analytics
    if (typeof gtag !== 'undefined') {
        gtag('config', 'GA_MEASUREMENT_ID');
    }
    
    // Facebook Pixel
    if (typeof fbq !== 'undefined') {
        fbq('track', 'PageView');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('CPA Landing Page loaded');
    initAnalytics();
});