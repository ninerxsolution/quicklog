const fs = require('fs');
const readline = require('readline');

function timestamp() {
    return new Date().toISOString();
}

function createLogger(logFile) {
    let logs = [];

    // Load logs if they exist
    if (fs.existsSync(logFile)) {
        try {
            logs = JSON.parse(fs.readFileSync(logFile));
        } catch (error) {
            console.error(`[ERROR] Failed to parse ${logFile}:`, error.message);
            logs = [];
        }
    }

    function saveLogs() {
        fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
    }

    function log(type, message) {
        const entry = {
            time: timestamp(),
            type: type,
            message: message,
        };
        
        // Save the log entry
        logs.push(entry);
        saveLogs();
        
        // Clear the current line and print the log message
        const output = `${entry.time} [${type}] ${message}`;
        process.stdout.write('\r\x1B[K' + output + '\n');
        
        return entry;
    }

    function removePreviousLog() {
        if (logs.length > 0) {
            logs.pop();
            saveLogs();
            return true;
        }
        return false;
    }

    return {
        log,
        removePreviousLog,
        getLogs: () => [...logs]
    };
}

module.exports = { createLogger, timestamp };
