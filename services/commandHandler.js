const logger = require('../utils/logger');

function createCommandHandler(loggerInstance) {
    function handleCommand(input) {
        if (!input) return false;

        if (input.startsWith("cons:")) {
            const command = input.slice(5).trim();
            
            switch (command) {
                case 'exit':
                    loggerInstance.log("INFO", "Exit program");
                    return { shouldExit: true };

                case 'rm log -prev':
                    loggerInstance.log("CONS", "cons: rm log -prev");
                    const removed = loggerInstance.removePreviousLog();
                    if (removed) {
                        loggerInstance.log("INFO", "Removed previous log successfully");
                    } else {
                        loggerInstance.log("WARN", "No log to remove");
                    }
                    return { shouldExit: false };

                default:
                    loggerInstance.log("WARN", `Unknown command: ${command}`);
                    return { shouldExit: false };
            }
        } else {
            loggerInstance.log("LOG", input);
            return { shouldExit: false };
        }
    }

    return {
        handleCommand
    };
}

module.exports = { createCommandHandler };
