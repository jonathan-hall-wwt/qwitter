# Utilities

This directory contains shared utility functions used throughout the Qwitter application.

## Available Utilities

### `truncateText(text, maxLength)`

Truncates text to a maximum length and appends an ellipsis if truncated.

**Parameters:**
- `text` (string): The text to truncate
- `maxLength` (number): Maximum length before truncation

**Returns:**
- (string): The truncated text with ellipsis if needed, or the original text if within limit

**Examples:**
```javascript
import { truncateText } from '@/utils/truncateText'

truncateText('Hello World', 5)  // 'Hello...'
truncateText('Hi', 10)           // 'Hi'
truncateText('', 5)              // ''
```

**Edge Cases:**
- Returns empty string for null, undefined, or non-string inputs
- Returns original text for invalid maxLength (negative or non-number)
- Handles emojis and special characters correctly

## Testing

Run the test suite:
```bash
npm test
```

Or run directly:
```bash
node test/truncateText.test.js
```
