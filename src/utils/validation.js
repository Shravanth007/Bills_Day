export const validateAmount = (amount) => {
  const numAmount = parseFloat(amount);

  if (!amount || amount.trim() === '') {
    return { isValid: false, message: 'Amount is required' };
  }

  if (isNaN(numAmount)) {
    return { isValid: false, message: 'Please enter a valid number' };
  }

  if (numAmount <= 0) {
    return { isValid: false, message: 'Amount must be greater than zero' };
  }

  if (numAmount > 1000000) {
    return { isValid: false, message: 'Amount cannot exceed ₹10,00,000' };
  }

  return { isValid: true, message: '' };
};

export const validateDate = (date) => {
  if (!date) {
    return { isValid: false, message: 'Date is required' };
  }

  const billDate = new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  if (billDate > today) {
    return { isValid: false, message: 'Bill date cannot be in the future' };
  }

  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 5);

  if (billDate < oneYearAgo) {
    return { isValid: false, message: 'Bill date cannot be more than 5 years ago' };
  }

  return { isValid: true, message: '' };
};

export const validateNote = (note) => {
  if (note && note.length > 500) {
    return { isValid: false, message: 'Note cannot exceed 500 characters' };
  }

  return { isValid: true, message: '' };
};

export const validateProfile = (profile) => {
  const errors = {};

  if (!profile.name || profile.name.trim() === '') {
    errors.name = 'Name is required';
  } else if (profile.name.length > 50) {
    errors.name = 'Name cannot exceed 50 characters';
  }

  if (profile.email && profile.email.trim() !== '') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profile.email)) {
      errors.email = 'Please enter a valid email address';
    }
  }

  if (profile.phone && profile.phone.trim() !== '') {
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(profile.phone.replace(/\s/g, ''))) {
      errors.phone = 'Please enter a valid 10-digit phone number';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  if (hour < 21) return 'Good Evening';
  return 'Good Night';
};
