
# KBR Hospital Admin Dashboard

This is the admin dashboard for KBR Hospital, featuring a mobile-first UI with invoice management and WhatsApp integration.

## Features

- Admin dashboard for hospital management
- Patient appointment tracking
- Invoice generation and management
- WhatsApp integration for sending invoices
- Firebase authentication and data storage

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Firebase account
- WhatsApp Business API credentials

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/KBR-admin.git
   cd KBR-admin
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Configure environment variables
   - Create a `.env` file based on `.env.example`
   - Add your Firebase and WhatsApp API credentials

4. Run the development server
   ```bash
   npm run dev
   ```

## WhatsApp Integration

The admin dashboard includes WhatsApp integration for sending invoices directly to patients. See the following documentation files for details:

- [WhatsApp Integration Summary](./WHATSAPP_INTEGRATION_SUMMARY.md)
- [WhatsApp API Setup Guide](./WHATSAPP_API_SETUP.md)
- [Troubleshooting Guide](./WHATSAPP_TROUBLESHOOTING.md)

### Key WhatsApp Features

- Send invoice PDFs to patients via WhatsApp
- Send formatted invoice details as text messages
- International phone number support
- Robust error handling and fallbacks
