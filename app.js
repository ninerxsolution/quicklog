const readline = require('readline');
const { createLogger } = require('./utils/logger');
const { createCommandHandler } = require('./services/commandHandler');
const { LOG_FILE, WELCOME_MESSAGE, EXIT_MESSAGE } = require('./config/constants');

class QuickLogApp {
    constructor() {
        this.logger = createLogger(LOG_FILE);
        this.commandHandler = createCommandHandler(this.logger);

        // Set up readline interface to automatically echo user input
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            prompt: '> ',
            terminal: true
        });

        // Ensure cursor is visible
        process.stdout.write('\x1B[?25h');

        // Remove the line that contained the user's raw input before logging
        this.rl.on('line', (input) => {
            // Move cursor one line up (to the line containing the user's input)
            readline.moveCursor(process.stdout, 0, -1);
            // Clear that entire line
            readline.clearLine(process.stdout, 0);
            readline.cursorTo(process.stdout, 0);

            input = input.trim();
            if (input) {
                const { shouldExit } = this.commandHandler.handleCommand(input);
                if (shouldExit) {
                    return this.cleanupAndExit();
                }
            }
            // Re-show the prompt for the next input
            this.rl.prompt();
        });
    }
    
    handleKeyPress(key) {
        // Handle Ctrl+C
        if (key === '\x03') {
            this.cleanupAndExit();
            return;
        }
        
        // Handle Enter key
        if (key === '\r' || key === '\n' || key === '\r\n') {
            if (this.input.trim()) {
                // Clear the current line
                process.stdout.write('\r\x1B[K');
                
                // Process the command
                const { shouldExit } = this.commandHandler.handleCommand(this.input);
                if (shouldExit) {
                    this.cleanupAndExit();
                    return;
                }
            }
            
            // Reset input and show new prompt
            this.input = '';
            process.stdout.write('> ');
            return;
        }
        
        // Handle backspace
        if (key === '\b' || key === '\x7f') {
            if (this.input.length > 0) {
                this.input = this.input.slice(0, -1);
            }
            return;
        }
        
        // Add printable characters to input
        if (key.length === 1 && key >= ' ') {
            this.input += key;
        }
    }

    start() {
        console.log(WELCOME_MESSAGE);
        this.rl.prompt();
        
        // Handle process termination
        process.on('SIGINT', () => this.cleanupAndExit());
    }
    
    cleanupAndExit() {
        // Show cursor and clean up
        process.stdout.write('\x1B[?25h\n' + EXIT_MESSAGE + '\n');
        if (process.stdin.isTTY) {
            process.stdin.setRawMode(false);
        }
        process.exit(0);
    }
}

module.exports = QuickLogApp;
