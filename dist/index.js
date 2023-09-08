"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const error_middleware_1 = require("./utils/middleware/error.middleware");
const typegoose_1 = require("@typegoose/typegoose");
const cron_1 = require("./adminModule/workOrderModule/cron");
const eFileUpload = require("express-fileupload");
var socket = require('socket.io');
(() => __awaiter(void 0, void 0, void 0, function* () {
    const mainRoutes = require("./mainRoutes");
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)({ origin: "*" }));
    app.use((0, helmet_1.default)());
    app.use(express_1.default.json({ limit: "5000mb" }));
    app.use(express_1.default.urlencoded({
        limit: "5000mb",
        extended: true,
        parameterLimit: 50000000,
    }));
    cron_1.workOrderCron.start();
    typegoose_1.mongoose
        .connect(process.env.DB_CONNECTION_STRING, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        useFindAndModify: false,
        useCreateIndex: true,
    })
        .then(() => {
        console.log("Connected to database!");
    })
        .catch(() => {
        console.log("Connection failed!");
    });
    typegoose_1.mongoose.set("debug", false);
    app.use(eFileUpload());
    app.use("/status", (req, res, next) => {
        res.send({ message: "Success" });
    });
    app.use("/api", mainRoutes);
    app.use(error_middleware_1.errorHandler);
    const port = process.env.PORT || 7200;
    var server = app.listen(port, () => console.log(`API server started at http://localhost:${port}`));
    let io = socket(server, {
        cors: {
            origins: ['http://localhost:7201', 'https://admin.o2click.in', 'ws://3.6.251.228:7201', 'ws://localhost:7201', 'wss://admin.o2click.in', 'ws://3.6.251.228:7201']
        }
    });
    io.on('connection', function (socket) {
        console.log(`${socket.id} is connected`);
        console.log('a user connected');
        socket.on('disconnect', () => {
            console.log('user disconnected');
        });
        socket.on('my message', (msg) => {
            console.log('message: ' + msg);
        });
    });
    const socketIoObject = io;
    module.exports.ioObject = socketIoObject;
}))();
