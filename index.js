const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// ─── Appenchi Bot Configuration ──────────────────────────────────────────────

const APPENCHI_BRAND = {
    greeting: `◆ *APPENCHI: AUTOMATED SOLUTIONS*\n_Synchronizing the future._\n\nWelcome. Which automation process can we help you with today?\n\nReply with a number to continue:\n\n*1.* 🔍 Consulting\n*2.* 🔗 Systems Integration\n*3.* ⚙️  Workflow Optimization\n*4.* 📞 Contact Information`,

    menu: `◆ *APPENCHI SERVICES MENU*\n\n*1.* 🔍 Consulting\n*2.* 🔗 Systems Integration\n*3.* ⚙️  Workflow Optimization\n*4.* 📞 Contact Information\n\nReply with the option number.`,

    services: {
        consulting: `◆ *CONSULTING*\n\nWe analyze your current operations and design a custom automation roadmap.\n\nDeliverables:\n• Process audit & gap analysis\n• Automation feasibility report\n• ROI projection\n\nType *menu* to return to the main menu.`,

        integration: `◆ *SYSTEMS INTEGRATION*\n\nWe connect your existing platforms into a unified, synchronized data flow.\n\nCapabilities:\n• REST / GraphQL API integration\n• ERP, CRM & third-party connectors\n• Real-time data synchronization\n\nType *menu* to return to the main menu.`,

        workflow: `◆ *WORKFLOW OPTIMIZATION*\n\nWe eliminate manual bottlenecks and build intelligent automated pipelines.\n\nCapabilities:\n• Business process mapping (BPM)\n• RPA & task automation\n• KPI monitoring dashboards\n\nType *menu* to return to the main menu.`,

        contact: `◆ *CONTACT INFORMATION*\n\n📧 Email: info@appenchi.com\n🌐 Company: Appenchi: Automated Solutions\n💬 WhatsApp: This channel\n\n_We typically respond within 24 business hours._\n\nType *menu* to return to the main menu.`,
    },

    unknown: `◆ *APPENCHI*\n\nI didn't quite catch that. Type *menu* to see available options or *hello* to restart.`,
};

// ─── Session State ────────────────────────────────────────────────────────────
// Simple in-memory session tracker (per chat)
const sessions = {};

// ─── Puppeteer Args (optimized for Linux / Docker / Render) ──────────────────
const PUPPETEER_ARGS = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-accelerated-2d-canvas',
    '--no-first-run',
    '--no-zygote',
    '--single-process',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-default-apps',
    '--disable-sync',
    '--disable-translate',
    '--hide-scrollbars',
    '--metrics-recording-only',
    '--mute-audio',
    '--safebrowsing-disable-auto-update',
];

// ─── Client Initialization ────────────────────────────────────────────────────
const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: './session',        // persisted session folder
    }),
    puppeteer: {
        headless: true,
        executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium-browser',
        args: PUPPETEER_ARGS,
    },
    // Reconnect automatically on disconnect
    restartOnAuthFail: true,
});

// ─── Event: QR Code ───────────────────────────────────────────────────────────
client.on('qr', (qr) => {
    console.log('\n◆ APPENCHI BOT — Scan the QR code below to authenticate:\n');
    qrcode.generate(qr, { small: true });
    console.log('\n[INFO] Open WhatsApp → Linked Devices → Link a Device\n');
});

// ─── Event: Ready ─────────────────────────────────────────────────────────────
client.on('ready', () => {
    console.log('◆ APPENCHI BOT — Online. Synchronizing the future.\n');
});

// ─── Event: Authenticated ─────────────────────────────────────────────────────
client.on('authenticated', () => {
    console.log('[AUTH] Session authenticated successfully.');
});

// ─── Event: Auth Failure ──────────────────────────────────────────────────────
client.on('auth_failure', (msg) => {
    console.error('[AUTH FAILURE]', msg);
    console.error('[INFO] Delete the ./session folder and restart to re-authenticate.');
});

// ─── Event: Disconnected ──────────────────────────────────────────────────────
client.on('disconnected', (reason) => {
    console.warn('[DISCONNECTED]', reason);
    console.warn('[INFO] Attempting to reinitialize...');
    client.initialize();
});

// ─── Message Handler ──────────────────────────────────────────────────────────
client.on('message', async (msg) => {
    // Ignore group messages, status updates, and messages from self
    if (msg.isGroupMsg || msg.from === 'status@broadcast' || msg.fromMe) return;

    const chatId = msg.from;
    const body   = msg.body.trim().toLowerCase();

    try {
        // ── Greetings ────────────────────────────────────────────────────────
        if (['hello', 'hi', 'hey', 'hola', 'start', '/start'].includes(body)) {
            sessions[chatId] = 'menu';
            await msg.reply(APPENCHI_BRAND.greeting);
            return;
        }

        // ── Main Menu ────────────────────────────────────────────────────────
        if (['menu', 'menú', 'back', 'options', 'help'].includes(body)) {
            sessions[chatId] = 'menu';
            await msg.reply(APPENCHI_BRAND.menu);
            return;
        }

        // ── Service Selection ────────────────────────────────────────────────
        if (body === '1' || body.includes('consulting') || body.includes('consultin')) {
            await msg.reply(APPENCHI_BRAND.services.consulting);
            return;
        }

        if (body === '2' || body.includes('integration') || body.includes('integración')) {
            await msg.reply(APPENCHI_BRAND.services.integration);
            return;
        }

        if (body === '3' || body.includes('workflow') || body.includes('optimization') || body.includes('optimizaci')) {
            await msg.reply(APPENCHI_BRAND.services.workflow);
            return;
        }

        if (body === '4' || body.includes('contact') || body.includes('email') || body.includes('phone') || body.includes('info')) {
            await msg.reply(APPENCHI_BRAND.services.contact);
            return;
        }

        // ── Fallback ─────────────────────────────────────────────────────────
        await msg.reply(APPENCHI_BRAND.unknown);

    } catch (err) {
        console.error('[MESSAGE ERROR]', err);
    }
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
process.on('SIGINT',  () => { console.log('\n[SHUTDOWN] SIGINT received. Closing client...'); client.destroy(); process.exit(0); });
process.on('SIGTERM', () => { console.log('\n[SHUTDOWN] SIGTERM received. Closing client...'); client.destroy(); process.exit(0); });

// ─── Boot ─────────────────────────────────────────────────────────────────────
console.log('◆ APPENCHI: AUTOMATED SOLUTIONS');
console.log('  Synchronizing the future.\n');
console.log('[INIT] Starting WhatsApp client...\n');

client.initialize();
