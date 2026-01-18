# Setup Instructions

## Backend Setup

1. **Install dependencies** (if not already done):
   ```bash
   cd backend
   npm install dotenv
   ```

2. **Create `.env` file** from the example:
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env`** with your actual credentials:
   ```env
   MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=8010
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start the backend server**:
   ```bash
   npm start
   ```

## Frontend Setup

1. **Create `.env` file** (optional, uses defaults):
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env`** if needed:
   ```env
   VITE_API_URL=http://localhost:8010/api
   ```

3. **Start the frontend**:
   ```bash
   npm run dev
   ```

## Testing the New Features

### 1. Test Role Selection in Registration
- Navigate to `/login`
- Click "S'inscrire"
- Fill in the form
- Select a role from the dropdown (Étudiant, Enseignant, Scolarité, Administrateur)
- Submit the form

### 2. Test Student with Email
- Create a new student via the API or UI
- Include an email field
- Verify the email is saved and displayed

### 3. Test Input Validation
Try submitting invalid data to test validation:
- Empty fields
- Invalid email format
- Grade outside 0-20 range
- Password less than 6 characters

### 4. Test Error Boundary
- Trigger a component error (e.g., access undefined property)
- Verify the error boundary catches it and displays a friendly message

### 5. Test GET /api/students/:id
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8010/api/students/STUDENT_ID
```

## Environment Variables Reference

### Backend (.env)
| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for JWT tokens | `your_secret_key` |
| `PORT` | Server port | `8010` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend (.env)
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:8010/api` |

## Security Notes

⚠️ **IMPORTANT**: 
- Never commit `.env` files to version control
- The `.env` file is already in `.gitignore`
- Use strong, random values for `JWT_SECRET` in production
- Rotate credentials regularly
- Use different credentials for development and production

## Troubleshooting

### Backend won't start
- Check if `.env` file exists in `backend/` directory
- Verify MongoDB URI is correct
- Ensure `dotenv` package is installed

### Frontend can't connect to backend
- Verify backend is running on port 8010
- Check CORS configuration in `backend/server.js`
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL

### Validation errors
- Check the validation middleware in `backend/middleware/validation.js`
- Verify your data matches the expected format
- Check browser console and server logs for detailed error messages
