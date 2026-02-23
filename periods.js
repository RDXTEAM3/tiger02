// api/periods.js
let periodData = {
    '30s': {
        base: '20260222100052024',
        epoch: Date.now()
    },
    '1min': {
        base: '20260222100010692',
        epoch: Date.now()
    }
};

const DURATION_30S = 30000; // 30 seconds in ms
const DURATION_1MIN = 60000; // 60 seconds in ms

function getCurrentPeriod(type) {
    const data = periodData[type];
    if (!data) return null;
    const now = Date.now();
    const elapsed = now - data.epoch;
    const increments = Math.floor(elapsed / (type === '30s' ? DURATION_30S : DURATION_1MIN));
    let base = BigInt(data.base);
    base += BigInt(increments);
    return base.toString();
}

export default function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method === 'GET') {
        const result = {
            '30s': getCurrentPeriod('30s'),
            '1min': getCurrentPeriod('1min')
        };
        return res.status(200).json(result);
    }

    if (req.method === 'POST') {
        const { type, period } = req.body;
        if (type === '30s' || type === '1min') {
            periodData[type] = {
                base: period,
                epoch: Date.now()
            };
            return res.status(200).json({ success: true });
        }
        return res.status(400).json({ error: 'Invalid type' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
}