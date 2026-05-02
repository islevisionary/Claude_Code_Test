/**
 * Validates order creation payload.
 * @param {object} data - The order data to validate.
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateCreate(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Request body must be an object'] };
  }

  // userId is required
  if (!data.userId || typeof data.userId !== 'string' || !data.userId.trim()) {
    errors.push('userId is required and must be a non-empty string');
  }

  // items must be a non-empty array
  if (!Array.isArray(data.items)) {
    errors.push('items must be an array');
  } else if (data.items.length === 0) {
    errors.push('items must contain at least one item');
  } else {
    data.items.forEach((item, index) => {
      if (!item || typeof item !== 'object') {
        errors.push(`items[${index}] must be an object`);
      } else {
        if (!item.productId || typeof item.productId !== 'string' || !item.productId.trim()) {
          errors.push(`items[${index}].productId is required and must be a non-empty string`);
        }
        if (typeof item.quantity !== 'number' || item.quantity < 1 || !Number.isInteger(item.quantity)) {
          errors.push(`items[${index}].quantity must be a positive integer`);
        }
      }
    });
  }

  // total must be a positive number
  if (typeof data.total !== 'number' || data.total <= 0 || !isFinite(data.total)) {
    errors.push('total must be a positive number');
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validateCreate };
