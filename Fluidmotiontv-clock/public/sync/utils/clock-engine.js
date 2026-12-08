export function initDragonClock(config = { masterNode: 'https://fluidmotiontv.tech', interval: 1000 }) {
    console.log('Initializing Dragon 9 Harmonic Clock synced to master node:', config.masterNode);
    const updateClock = async () => {
        try {
            const response = await fetch(`${config.masterNode}/api/time`);
            const data = await response.json();
            window.__DRAGON_TIME__ = data.timestamp;
        } catch (e) {
            const now = new Date();
            window.__DRAGON_TIME__ = now.getTime();
        }
    };
    updateClock();
    setInterval(updateClock, config.interval);
}
