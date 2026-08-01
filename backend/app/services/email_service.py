"""Email notification service"""

import smtplib
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional
from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Handles sending email notifications"""

    def __init__(self):
        self.host = settings.SMTP_HOST
        self.port = settings.SMTP_PORT
        self.user = settings.SMTP_USER
        self.password = settings.SMTP_PASSWORD
        self.from_email = settings.SMTP_FROM
        self.from_name = settings.SMTP_FROM_NAME

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_body: str,
        text_body: Optional[str] = None,
    ) -> bool:
        """
        Send an email.

        Args:
            to_email: Recipient email
            subject: Email subject
            html_body: HTML email body
            text_body: Plain text fallback

        Returns:
            True if sent successfully
        """
        if not settings.ENABLE_EMAIL_NOTIFICATIONS:
            logger.info(f"Email notifications disabled. Would have sent to {to_email}")
            return True

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{self.from_name} <{self.from_email}>"
            msg["To"] = to_email

            if text_body:
                msg.attach(MIMEText(text_body, "plain"))
            msg.attach(MIMEText(html_body, "html"))

            with smtplib.SMTP(self.host, self.port) as server:
                server.ehlo()
                server.starttls()
                server.login(self.user, self.password)
                server.sendmail(self.from_email, to_email, msg.as_string())

            logger.info(f"Email sent to {to_email}: {subject}")
            return True

        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            return False

    async def send_welcome_email(self, to_email: str, first_name: str) -> bool:
        """Send welcome email to new user"""
        subject = f"Welcome to {settings.APP_NAME}!"
        html = f"""
        <html><body>
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#f97316">Welcome, {first_name}!</h2>
          <p>Thank you for joining <strong>{settings.APP_NAME}</strong>.</p>
          <p>Browse our premium inventory of imported vehicles and find your dream car.</p>
          <a href="{settings.allowed_origins_list[0]}/vehicles"
             style="background:#f97316;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:16px">
            Browse Vehicles
          </a>
          <p style="margin-top:32px;color:#666;font-size:12px">
            If you did not create this account, please ignore this email.
          </p>
        </div>
        </body></html>
        """
        return await self.send_email(to_email, subject, html)

    async def send_password_reset_email(
        self, to_email: str, first_name: str, reset_token: str
    ) -> bool:
        """Send password reset email"""
        reset_url = f"{settings.allowed_origins_list[0]}/reset-password?token={reset_token}"
        subject = "Reset Your Password"
        html = f"""
        <html><body>
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h2>Password Reset Request</h2>
          <p>Hi {first_name},</p>
          <p>We received a request to reset your password. Click the button below to create a new password.</p>
          <a href="{reset_url}"
             style="background:#f97316;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0">
            Reset Password
          </a>
          <p>This link expires in 24 hours.</p>
          <p style="color:#666;font-size:12px">
            If you did not request a password reset, please ignore this email.
          </p>
        </div>
        </body></html>
        """
        return await self.send_email(to_email, subject, html)

    async def send_reservation_confirmation(
        self, to_email: str, first_name: str, reservation_number: str, vehicle_name: str
    ) -> bool:
        """Send reservation confirmation email"""
        subject = f"Reservation Confirmed – {reservation_number}"
        html = f"""
        <html><body>
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#f97316">Reservation Confirmed!</h2>
          <p>Hi {first_name},</p>
          <p>Your reservation for <strong>{vehicle_name}</strong> has been received.</p>
          <p><strong>Reference:</strong> {reservation_number}</p>
          <p>Our sales team will contact you within 24 hours to confirm the details.</p>
          <a href="{settings.allowed_origins_list[0]}/dashboard/reservations"
             style="background:#f97316;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:16px">
            View Reservation
          </a>
        </div>
        </body></html>
        """
        return await self.send_email(to_email, subject, html)

    async def send_import_request_update(
        self, to_email: str, first_name: str, request_number: str, status: str, message: str
    ) -> bool:
        """Send import request status update"""
        subject = f"Import Request Update – {request_number}"
        html = f"""
        <html><body>
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h2>Import Request Update</h2>
          <p>Hi {first_name},</p>
          <p>Your import request <strong>{request_number}</strong> has been updated.</p>
          <p><strong>Status:</strong> {status.replace("_", " ").title()}</p>
          <p>{message}</p>
          <a href="{settings.allowed_origins_list[0]}/dashboard/import-requests"
             style="background:#f97316;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:16px">
            View Request
          </a>
        </div>
        </body></html>
        """
        return await self.send_email(to_email, subject, html)
