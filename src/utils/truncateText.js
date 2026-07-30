/**
 * Truncates text to a maximum length and appends an ellipsis if truncated.
 * 
 * @param {string} text - The text to truncate
 * @param {number} maxLength - Maximum length before truncation
 * @returns {string} The truncated text with ellipsis if needed
 * 
 * @example
 * truncateText('Hello World', 5) // 'Hello...'
 * truncateText('Hi', 10) // 'Hi'
 * truncateText('', 5) // ''
 */
export function truncateText(text, maxLength) {
  // Handle edge cases
  if (!text || typeof text !== 'string') {
    return '';
  }
  
  if (typeof maxLength !== 'number' || maxLength < 0) {
    return text;
  }
  
  // If text is within limit, return as-is
  if (text.length <= maxLength) {
    return text;
  }
  
  // Truncate and add ellipsis
  return text.slice(0, maxLength) + '...';
}

export default truncateText;
