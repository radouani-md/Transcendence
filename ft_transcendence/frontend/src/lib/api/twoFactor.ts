async function request<T>( // 2FA: shared function for all the 2FA calls
  path: string, // 2FA: end of the address
  token: string | null, // 2FA: token of the user, or null
  body?: Record<string, string>, // 2FA: data to send, optional
): Promise<T> { // 2FA: returns the answer of the backend
  const response = await fetch(`/auth/${path}`, { // 2FA: call the auth service
    method: path === "current-user" ? "GET" : "POST", // 2FA: GET to read, POST for the rest
    headers: { // 2FA: request headers
      Authorization: `Bearer ${token}`, // 2FA: proves who the user is
      "Content-Type": "application/json", // 2FA: we send JSON
    }, // 2FA: end of this block
    body: body ? JSON.stringify(body) : undefined, // 2FA: add the data if there is some
  }); // 2FA: end of this block
  const data = await response.json().catch(() => null); // 2FA: read the answer, or null if it is not JSON

  if (!response.ok) { // 2FA: the backend refused
    const message = data?.message; // 2FA: message of the backend
    throw new Error(Array.isArray(message) ? message[0] : message); // 2FA: give the message to the page
  } // 2FA: end of this block

  return data; // 2FA: give the answer
} // 2FA: end of this block

export async function getTwoFactorStatus(token: string | null) { // 2FA: is 2FA on for this user
  const user = await request<{ twoFactorEnabled: boolean }>( // 2FA: read the current user
    "current-user", // 2FA: address of the current user
    token, // 2FA: token of the user
  ); // 2FA: end of this block
  return user.twoFactorEnabled; // 2FA: true or false
} // 2FA: end of this block

export function setupTwoFactor(token: string | null) { // 2FA: ask for the first code
  return request<{ message: string }>("2fa/setup", token); // 2FA: the backend sends the email
} // 2FA: end of this block

export function enableTwoFactor(token: string | null, code: string) { // 2FA: turn 2FA on
  return request<{ message: string }>("2fa/enable", token, { code }); // 2FA: send the code
} // 2FA: end of this block

export function disableTwoFactor(token: string | null, password: string) { // 2FA: turn 2FA off
  return request<{ message: string }>("2fa/disable", token, { password }); // 2FA: send the password
} // 2FA: end of this block