export function validateNewPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (password.length < 8 || password.length > 128) {
    return "Password must be between 8 and 128 characters.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }
  if (password !== confirmPassword) {
    return "New password and confirmation do not match.";
  }
  return null;
}

export function validateChangePassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): string | null {
  if (!currentPassword) {
    return "Current password is required.";
  }
  if (currentPassword === newPassword) {
    return "New password must be different from your current password.";
  }
  return validateNewPassword(newPassword, confirmPassword);
}
