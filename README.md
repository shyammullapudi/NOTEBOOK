# Notes Website

A clean and user-friendly notes application built with React frontend and Express backend, using PostgreSQL database.

## Features

- ✅ Add, edit, and delete notes
- ✅ Search functionality
- ✅ Categorization of notes
- ✅ Display created date
- ✅ Option to pin important notes
- ✅ Tags system
- ✅ Priority levels (low, normal, high)
- ✅ Responsive design
- ✅ PostgreSQL database integration

## Tech Stack

- **Frontend**: React 19
- **Backend**: Express.js
- **Database**: PostgreSQL (Neon)
- **Styling**: CSS3 with modern design

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- PostgreSQL database (Neon account for cloud database)

### Installation

1. **Clone or download the project**

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Database Setup**
   The database table will be created automatically when you run the initialization script:
   ```bash
   node db-init.js
   ```

4. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

### Environment Configuration

The `.env` file in the root directory contains:
- `PORT=5000` - Backend server port
- `DATABASE_URL` - PostgreSQL connection string
- `NEON_DATA_API_URL` - Neon Data API URL (optional)

### Running the Application

1. **Start the Backend**
   ```bash
   cd backend
   npm start
   # or for development with auto-restart
   npm run dev
   ```

2. **Start the Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm start
   ```

3. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Endpoints

### Notes
- `GET /api/notes` - Get all notes (with optional search and category filters)
- `GET /api/notes/:id` - Get a specific note
- `POST /api/notes` - Create a new note
- `PUT /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note

### Categories
- `GET /api/categories` - Get all unique categories

## Database Schema

```sql
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    category VARCHAR(100) DEFAULT 'general',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pinned BOOLEAN DEFAULT FALSE,
    tags TEXT[] DEFAULT '{}',
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high'))
);
```

## Additional Features Implemented

- **Search**: Full-text search across title and content
- **Categories**: Organize notes by categories
- **Tags**: Add multiple tags to notes
- **Priority**: Set priority levels with visual indicators
- **Pinning**: Pin important notes to the top
- **Responsive Design**: Works on desktop and mobile
- **Date Display**: Shows creation and update dates
- **Visual Feedback**: Hover effects and smooth transitions

## Development

### Available Scripts

**Backend:**
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

**Frontend:**
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## Contributing

Feel free to submit issues and enhancement requests!