// Store latest battery data in memory
let batteryData = {
    voltage: 0,
    soc: 0,
    current: 0,
    temperature: 0,
    cycleCount: 0,
    remainingCapacity: 0,
    fullChargeCapacity: 3000,
    timeToEmpty: 0,
    status: "Unknown",
    lastUpdate: new Date().toISOString()
};

export default function handler(req, res) {
    // Enable CORS for GitHub Pages
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');
    
    // Handle preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    // POST - ESP32 sends data
    if (req.method === 'POST') {
        // Optional: Add simple authentication
        const apiKey = req.headers['x-api-key'];
        if (apiKey && apiKey !== 'your-secret-key-123') {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        batteryData = {
            ...req.body,
            lastUpdate: new Date().toISOString()
        };
        
        console.log('Received battery data:', batteryData);
        return res.status(200).json({ status: 'success', data: batteryData });
    }
    
    // GET - GitHub Pages fetches data
    if (req.method === 'GET') {
        // Check if data is stale (older than 30 seconds)
        const lastUpdateTime = new Date(batteryData.lastUpdate);
        const now = new Date();
        const secondsAgo = (now - lastUpdateTime) / 1000;
        
        return res.status(200).json({
            ...batteryData,
            online: secondsAgo < 30
        });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
}
