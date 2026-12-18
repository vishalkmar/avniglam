/**
 * Where emails for an admin account go, or null for "never email this account".
 * The owner signs in with an address that is only a username, so it is not written to: codes and alerts
 * go to the inbox verified in My security. Invited staff use the address they were invited on.
 */
export const inboxOf = (user) => user.otpEmail ?? (user.emailOtpEnabled ? user.email : null);
