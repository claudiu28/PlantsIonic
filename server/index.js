const http = require('http');
const express = require('express');
const constants = require('./const/constant');
const cors = require('cors');
const {Server} = require('socket.io');
const routesPlants = require('./routes/PlantsRoutes');
const routesAuth = require('./routes/UserRoutes');
const auth = require("./middleware/auth");
const jwt = require("jsonwebtoken");
const {JWT_SECRET} = require("./const/constant");
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

app.set('io', io);

io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
        return next(new Error('Authentication error: Missing token'));
    }
    try {
        socket.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (err) {
        next(new Error('Authentication error: Invalid token'));
    }
});

io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}, user: ${socket?.user.email})`);

    socket.join(`user_${socket?.user.id}`);

    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}, user: ${socket?.user.email})`);
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error.message);
    });
});

app.get('/', (req, res) => {
    res.json({message: 'Plant Care API is running'});
});

app.use("/api/auth", routesAuth);
app.use("/api/plants", auth, routesPlants);
server.listen(constants.PORT, constants.HOSTNAME, () => {
    console.log(`Server running at ${constants.SERVER}${constants.HOSTNAME}:${constants.PORT}/`);
});

