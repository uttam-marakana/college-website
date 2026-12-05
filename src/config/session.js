// How long a signed-in visitor can be inactive before they are signed out, in minutes.
// Admins have a shorter limit because their sessions can change content.
export const IDLE_MINUTES = { admin: 30, student: 60 };

// Seconds of warning shown before the automatic sign-out.
export const WARNING_SECONDS = 60;
