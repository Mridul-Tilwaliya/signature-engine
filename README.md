# Signature Engine

The Signature Engine is a full-stack application designed to facilitate the secure and efficient injection of signatures into PDF documents. It provides a user-friendly interface for dragging and dropping signature fields onto a PDF, and a robust backend for processing these requests, ensuring document integrity and maintaining an audit trail.

## Features

*   **Intuitive Drag-and-Drop Interface:** Easily place signature fields onto PDF documents using a responsive frontend.
*   **Responsive Field Anchoring:** Signature fields are anchored using percentage-based coordinates, ensuring they maintain their position relative to the PDF content across different screen sizes.
*   **Secure PDF Signature Injection:** Backend processing handles the secure injection of signatures into PDFs using `pdf-lib`, preserving aspect ratios.
*   **Comprehensive Audit Trail:** A MongoDB-based audit log tracks all signature operations, storing hashes of original and signed PDFs for verification.
*   **Human-like UI:** Thoughtful design choices, including intentional typos and a distinct orange theme, aim to provide a more human-centric user experience.
*   **File Uploads:** Supports PDF document uploads for signature processing.

## Technical Stack

### Frontend

*   **React:** A JavaScript library for building user interfaces.
*   **Vite:** A fast build tool for modern web projects.
*   **Tailwind CSS:** A utility-first CSS framework for rapid UI development.
*   **React Draggable:** For enabling drag-and-drop functionality of signature fields.
*   **React Resizable:** For allowing users to resize signature fields.

### Backend

*   **Node.js:** A JavaScript runtime environment.
*   **Express.js:** A fast, unopinionated, minimalist web framework for Node.js.
*   **MongoDB:** A NoSQL database for storing audit logs.
*   **Mongoose:** An ODM (Object Data Modeling) library for MongoDB and Node.js.
*   **Multer:** A Node.js middleware for handling `multipart/form-data`, primarily used for uploading files.
*   **pdf-lib:** A library for creating, modifying, and embedding content into PDF documents.
*   **Nodemon:** A utility that monitors for any changes in your source and automatically restarts your server.

## Setup and Installation

To get the Signature Engine up and running on your local machine, follow these steps:

### Prerequisites

*   Node.js (v20.19+ or v22.12+)
*   MongoDB (Community Server or Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/Mridul-Tilwaliya/signature-engine
cd signature-engine
```

### 2. Backend Setup

Navigate to the `backend` directory, install dependencies, and start the server.

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory and add your MongoDB connection string:

```
MONGO_URI=your_mongodb_connection_string
```

To start the backend server:

```bash
npm start
# Or, for development with hot-reloading:
npm run dev
```

### 3. Frontend Setup

Open a new terminal, navigate to the `frontend` directory, install dependencies, and start the development server.

```bash
cd ../frontend
npm install
npm run dev
```

This will start the frontend development server, usually accessible at `http://localhost:5173`.

## Running the Application

1.  Ensure both the backend and frontend servers are running in separate terminals.
2.  Open your web browser and navigate to the frontend application (e.g., `http://localhost:5173`).
3.  Upload a PDF document.
4.  Drag and drop signature fields onto the PDF.
5.  Click "Sign Doc" to process the PDF with the injected signatures.

## Known Issues

*   **"SOI not found in JPEG" error:** This error may occur in the backend when processing certain image types or corrupted image files during signature injection. This indicates a need for more robust image validation and error handling.
