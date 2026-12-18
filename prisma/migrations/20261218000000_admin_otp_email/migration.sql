-- Inbox for sign-in codes and alerts. Null: the sign-in email is only a username and is never written to.
ALTER TABLE "AdminUser" ADD COLUMN "otpEmail" TEXT;
