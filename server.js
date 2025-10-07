import express from 'express';
import cors from 'cors';
import helmet from 'helmet'
import morgan from 'morgan'
import { testConnection } from './config/db.js'
import userRoutes from './routes/userRoutes.js'
import postRoutes from './routes/postRoutes.js'
import commentRoutes from './routes/commentRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000

app.use(helmet())
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/users', userRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/comments', commentRoutes)

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() })
});

app.use('*', (req, res) => {
    res.status(404).json({ success: false, error: 'Route not found' })
})

app.use((error, req, res, next) => {
    console.error('Error:', error)
    res.status(500).json({ success: false, error: 'Internal server error' });
})

const startServer = async () => {
    try {
        await testConnection()
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`API available at http://localhost:${PORT}/api`)
        });
    } catch (err) {
        console.error('Failed to start server:', err)
        process.exit(1)
    }
}
startServer();
