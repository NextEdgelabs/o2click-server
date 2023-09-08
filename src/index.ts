import "dotenv/config";
import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./utils/middleware/error.middleware";
import { mongoose } from "@typegoose/typegoose";
import { workOrderCron } from './adminModule/workOrderModule/cron';
const eFileUpload = require("express-fileupload");
// var message_controller = require('./appModule/chat/message/message.controller');
import { Socket } from "socket.io";
var socket = require('socket.io');
(async () => {
  const mainRoutes = require("./mainRoutes");

  const app: Application = express();

  app.use(cors({ origin: "*" }));
  app.use(helmet());
  app.use(express.json({ limit: "5000mb" }));
  app.use(
    express.urlencoded({
      limit: "5000mb",
      extended: true,
      parameterLimit: 50000000,
    })
  );
  workOrderCron.start()
  mongoose
    .connect(
      process.env.DB_CONNECTION_STRING!,
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        useFindAndModify: false,
        useCreateIndex: true,
      }
    )
    .then(() => {
      console.log("Connected to database!");
      // console.log('Port');
    })
    .catch(() => {
      console.log("Connection failed!");
    });

  mongoose.set("debug", false);

  app.use(eFileUpload());
  app.use("/status", (req, res, next) => {
    res.send({ message: "Success" });
  });

  app.use("/api", mainRoutes);

  app.use(errorHandler);

  const port = process.env.PORT || 7200;
  // try {
  //   app.listen(port, () =>
  //     console.log(`API server started at http://localhost:${port}`)
  //   );
  // } catch (err) {
  //   console.log(err);
  // }

  var server = app.listen(port, () =>
    console.log(`API server started at http://localhost:${port}`)
  );
  let io = socket(server, {
    cors: {
      origins: ['http://localhost:7201', 'https://admin.o2click.in', 'ws://3.6.251.228:7201', 'ws://localhost:7201', 'wss://admin.o2click.in', 'ws://3.6.251.228:7201']
    }
  });

  io.on('connection', function (socket: Socket) {
    // message_controller.respond(socket);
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

})();
