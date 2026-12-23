// Send a JSON POST request and return the HTTP status.
async function post(path: string, body: object): Promise<number> {
  // Call the backend.
  const response = await fetch(path, {
    // Both routes use POST.
    method: "POST",
    // The body is JSON.
    headers: { "Content-Type": "application/json" },
    // Convert the data to text.
    body: JSON.stringify(body),
  });

  // The pages only need the status to choose a message.
  return response.status;
}

// FEAT-01: ask for the reset email.
export function requestPasswordReset(email: string) {
  // Route of the auth service.
  return post("/auth/forgot-password", { email });
}

// FEAT-01: save the new password.
export function resetPassword(
  // Token from the email link.
  token: string,
  // New password.
  newPassword: string,
  // Confirmation.
  confirmPassword: string,
) {
  // Route of the auth service.
  return post("/auth/reset-password", { token, newPassword, confirmPassword });
}
